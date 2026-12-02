/**
 * The Nexapp SSE API reference: every operation of the controller's two REST APIs, generated
 * so it can never fall behind the code.
 *
 * Sources, and nothing else:
 *   - Instaaccess/edge-api/management.yml and client.yml: the Swagger 2.0 specs the REST layer
 *     is generated from (571 operations, with their schemas);
 *   - Instaaccess/instaaccess/controller/internal/routes/hand_routes.json: the routes written by
 *     hand (1,466), each with its method, path and one-line summary, catalogued by a test in the
 *     controller so a new route cannot be missed.
 *
 * Both become OpenAPI 3 operations. They are grouped by API (Management, Client) and by area,
 * the first segment of the path (/edge/management/v1/identities/... is "Identities"), so the
 * spec's operations and the hand-written ones for the same resource share a page. One OpenAPI
 * document per area, carrying only the schemas it uses, keeps each page small; Fumadocs'
 * generateFiles writes the pages and its APIPage renders them (app/sse/[[...slug]]/page.tsx,
 * lib/openapi.sse.ts), as the controller handbook does.
 *
 * Writes content/sse/api (a third tab beside the ZTNA and SSE editions) and sse-openapi/.
 */
import { access, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import * as path from 'node:path';
import YAML from 'yaml';
import { generateFiles } from 'fumadocs-openapi';
import { createOpenAPI } from 'fumadocs-openapi/server';
import { APP_ROOT, EDGE_API, HAND_ROUTES, OUT, URL_BASE } from './config.ts';

type Any = Record<string, any>;
const API_OUT = path.join(OUT, 'api');
const SPEC_DIR = path.join(APP_ROOT, 'sse-openapi');
const METHODS = ['get', 'put', 'post', 'delete', 'patch', 'head', 'options'];
const BODYLESS = new Set(['get', 'head', 'delete', 'options']);

const APIS = [
  { key: 'management', title: 'Management API', file: 'management.yml', base: '/edge/management/v1', lede: 'What the console does, as an API: organisations, users, devices, applications, policies, gateways, logs and settings. Used with an administrator\'s session or an API key.' },
  { key: 'client', title: 'Client API', file: 'client.yml', base: '/edge/client/v1', lede: 'What the Instaaccess client and other SDK clients use: sign-in, enrolment, the signed-in identity\'s own services and sessions.' },
] as const;

// --- Swagger 2.0 -> OpenAPI 3 ---------------------------------------------------------
// The same conversion nexapp-controller/convert-spec.ts makes for the controller handbook,
// as a function: references move to components, bodies and form fields become requestBody,
// response schemas move under content.

const reref = (node: any): any => {
  if (Array.isArray(node)) return node.map(reref);
  if (node && typeof node === 'object') {
    const out: Any = {};
    for (const [k, v] of Object.entries(node)) out[k] = k === '$ref' && typeof v === 'string' ? v.replace('#/definitions/', '#/components/schemas/') : reref(v);
    return out;
  }
  return node;
};

function convertParam(p: Any): Any {
  const { name, in: loc, description, required, ...rest } = p;
  const schema: Any = {};
  for (const k of ['type', 'format', 'items', 'enum', 'default', 'minimum', 'maximum', 'pattern']) if (k in rest) schema[k] = rest[k];
  return { name, in: loc, ...(description ? { description } : {}), ...(loc === 'path' || required ? { required: true } : {}), schema: reref(Object.keys(schema).length ? schema : { type: 'string' }) };
}

function convertOperation(s: Any, op: Any, method: string): Any {
  const params = (op.parameters ?? []) as Any[];
  const body = params.find((p) => p.in === 'body');
  const form = params.filter((p) => p.in === 'formData');
  const o: Any = { ...op };
  delete o.parameters;
  delete o.consumes;
  delete o.produces;
  const rest = params.filter((p) => p.in !== 'body' && p.in !== 'formData');
  if (rest.length) o.parameters = rest.map(convertParam);
  if (body && !BODYLESS.has(method)) {
    const types = (op.consumes as string[]) ?? (s.consumes as string[]) ?? ['application/json'];
    o.requestBody = { required: body.required ?? false, ...(body.description ? { description: body.description } : {}), content: Object.fromEntries(types.map((t) => [t, { schema: reref(body.schema ?? {}) }])) };
  } else if (form.length && !BODYLESS.has(method)) {
    const props: Any = {};
    const required: string[] = [];
    for (const f of form) {
      const { name, required: req, in: _in, ...r } = f;
      props[name] = reref(r);
      if (req) required.push(name);
    }
    o.requestBody = { content: { [(op.consumes as string[])?.[0] ?? 'multipart/form-data']: { schema: { type: 'object', properties: props, ...(required.length ? { required } : {}) } } } };
  }
  const produces = (op.produces as string[]) ?? (s.produces as string[]) ?? ['application/json'];
  const responses: Any = {};
  for (const [code, r] of Object.entries((op.responses ?? {}) as Any)) {
    const rr = r as Any;
    responses[code] = { description: rr.description ?? '', ...(rr.schema ? { content: Object.fromEntries(produces.map((t) => [t, { schema: reref(rr.schema) }])) } : {}) };
  }
  o.responses = Object.keys(responses).length ? responses : { 200: { description: 'OK' } };
  return reref(o);
}

// --- areas ---------------------------------------------------------------------------

const ACRONYMS = new Set(['ai', 'api', 'apis', 'mfa', 'ztna', 'sse', 'dns', 'pam', 'jit', 'saml', 'oidc', 'scim', 'siem', 'sms', 'idp', 'mdm', 'edr', 'ip', 'url', 'casb', 'dlp', 'swg', 'rbi', 'ca', 'x509', 'totp', 'jwt', 'ssh', 'rdp', 'vnc', 'xdr', 'soc', 'iso', 'pki', 'crl', 'ocsp', 'tls', 'ssl', 'ldap', 'ad', 'aws', 'gcp', 'mcp', 'llm', 'otp', 'cidr', 'nat', 'vpn', 'ike', 'id', 'ids', 'csv', 'pdf', 'ui', 'dhcp', 'mac', 'nac', 'qos', 'sla', 'pop', 'pops', 'ztaa']);
const human = (seg: string) =>
  seg
    .split(/[-_]/)
    .filter(Boolean)
    .map((w, i) => (ACRONYMS.has(w.toLowerCase()) ? (w.toLowerCase().endsWith('s') && w.length > 3 && ACRONYMS.has(w.toLowerCase().slice(0, -1)) ? w.slice(0, -1).toUpperCase() + 's' : w.toUpperCase()) : i === 0 ? w[0].toUpperCase() + w.slice(1) : w))
    .join(' ');

/** Every component schema a node reaches, transitively. */
function schemaClosure(node: any, all: Any, into = new Set<string>()): Set<string> {
  const walk = (n: any) => {
    if (Array.isArray(n)) return n.forEach(walk);
    if (n && typeof n === 'object') {
      for (const [k, v] of Object.entries(n)) {
        if (k === '$ref' && typeof v === 'string' && v.startsWith('#/components/schemas/')) {
          const name = v.slice('#/components/schemas/'.length);
          if (!into.has(name) && all[name]) {
            into.add(name);
            walk(all[name]);
          }
        } else walk(v);
      }
    }
  };
  walk(node);
  return into;
}

const exists = (p: string) => access(p).then(() => true, () => false);

async function main() {
  if (!(await exists(HAND_ROUTES)) || !(await exists(path.join(EDGE_API, 'management.yml')))) {
    console.warn(`sse api reference: SKIPPED — the Nexapp SSE source is not where config.ts looks (set NXS_SRC). content/sse/api left as it was.`);
    return;
  }
  const hand = JSON.parse(await readFile(HAND_ROUTES, 'utf8')) as { method: string; path: string; summary?: string; package?: string }[];
  await rm(API_OUT, { recursive: true, force: true });
  await rm(SPEC_DIR, { recursive: true, force: true });
  await mkdir(SPEC_DIR, { recursive: true });
  await writeFile(path.join(SPEC_DIR, '.gitignore'), '*\n');

  const summary: { api: (typeof APIS)[number]; areas: { slug: string; title: string; ops: number }[]; ops: number; fromSpec: number; fromHand: number }[] = [];

  for (const api of APIS) {
    const s = YAML.parse(await readFile(path.join(EDGE_API, api.file), 'utf8')) as Any;
    const schemas = reref(s.definitions ?? {}) as Any;
    const securitySchemes: Any = {};
    for (const [name, def] of Object.entries((s.securityDefinitions ?? {}) as Any)) {
      const d = def as Any;
      securitySchemes[name] = d.type === 'basic' ? { type: 'http', scheme: 'basic' } : d.type === 'apiKey' ? { type: 'apiKey', in: d.in, name: d.name } : d;
    }

    // area -> path -> method -> operation
    const areas = new Map<string, Map<string, Any>>();
    const put = (route: string, method: string, op: Any) => {
      const seg = route.split('/')[1] || 'root';
      const byPath = areas.get(seg) ?? new Map<string, Any>();
      const item = byPath.get(route) ?? {};
      if (item[method]) return false; // the spec's own operation wins over a hand-written twin
      item[method] = op;
      byPath.set(route, item);
      areas.set(seg, byPath);
      return true;
    };

    let fromSpec = 0;
    for (const [route, item] of Object.entries((s.paths ?? {}) as Any)) {
      const shared = Array.isArray(item.parameters) ? item.parameters.filter((p: Any) => p.in !== 'body') : [];
      for (const method of METHODS) {
        if (!item[method]) continue;
        const op = convertOperation(s, { ...item[method], parameters: [...shared, ...(item[method].parameters ?? [])] }, method);
        op.tags = [human(route.split('/')[1] || 'root')];
        if (put(route, method, op)) fromSpec++;
      }
    }

    let fromHand = 0;
    for (const r of hand) {
      if (!r.path.startsWith(api.base + '/')) continue;
      const route = r.path.slice(api.base.length).replace(/:([A-Za-z_][A-Za-z0-9_]*)/g, '{$1}');
      const method = r.method.toLowerCase();
      const names = [...route.matchAll(/\{([^}]+)\}/g)].map((m) => m[1]);
      const op: Any = {
        tags: [human(route.split('/')[1] || 'root')],
        summary: r.summary ? r.summary[0].toUpperCase() + r.summary.slice(1) : `${r.method} ${route}`,
        operationId: `${method}-${route.replace(/[{}]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '')}`,
        ...(names.length ? { parameters: names.map((name) => ({ name, in: 'path', required: true, schema: { type: 'string' } })) } : {}),
        ...(BODYLESS.has(method) ? {} : { requestBody: { content: { 'application/json': { schema: { type: 'object' } } } } }),
        responses: { 200: { description: 'OK' } },
        'x-nexapp-source': `hand-written route in package ${r.package ?? 'routes'}`,
      };
      if (put(route, method, op)) fromHand++;
    }

    // One document per area, with only the schemas it reaches.
    const inputs: string[] = [];
    const areaList: { slug: string; title: string; ops: number }[] = [];
    for (const [seg, byPath] of [...areas].sort((a, b) => a[0].localeCompare(b[0]))) {
      const title = human(seg);
      const paths = Object.fromEntries(byPath);
      const used = schemaClosure(paths, schemas);
      const doc = {
        openapi: '3.0.3',
        info: { title: `${api.title}: ${title}`, version: s.info?.version ?? '1.0.0' },
        servers: [{ url: api.base }],
        tags: [{ name: title }],
        paths,
        components: { schemas: Object.fromEntries([...used].map((n) => [n, schemas[n]])), ...(Object.keys(securitySchemes).length ? { securitySchemes } : {}) },
        ...(s.security ? { security: s.security } : {}),
      };
      const file = path.join(SPEC_DIR, `${api.key}-${seg.replace(/[^A-Za-z0-9-]+/g, '-')}.json`);
      await writeFile(file, JSON.stringify(doc));
      inputs.push(file);
      const ops = [...byPath.values()].reduce((n, item) => n + Object.keys(item).length, 0);
      areaList.push({ slug: '', title, ops });
    }

    const out = path.join(API_OUT, api.key);
    const byTitle = new Map(areaList.map((a) => [a.title.toLowerCase().replace(/[^a-z0-9]/g, ''), a]));
    await generateFiles({
      input: createOpenAPI({ input: inputs }),
      output: out,
      per: 'tag',
      includeDescription: true,
      beforeWrite(files) {
        for (const f of files) {
          if (!f.path.endsWith('.mdx')) continue;
          const base = (f.path.split(/[\\/]/).pop() ?? '').replace(/\.mdx$/, '');
          const a = byTitle.get(base.toLowerCase().replace(/[^a-z0-9]/g, ''));
          if (!a) continue;
          a.slug = base;
          // The area's own name as the title (the library's camel-case splitter makes "I P A M" of acronyms).
          f.content = f.content
            .replace(/^title: .*$/m, `title: ${JSON.stringify(a.title)}`)
            .replace(/^description: .*$/m, '')
            .replace(/^---\n/, `---\ndescription: ${JSON.stringify(`${a.ops} operation${a.ops === 1 ? '' : 's'} under ${api.base}/…`)}\n`);
        }
      },
    });

    // The sidebar: A-Z separators, so a few hundred areas stay easy to scan.
    const pages: string[] = ['index'];
    let letter = '';
    for (const a of [...areaList].filter((x) => x.slug).sort((x, y) => x.title.localeCompare(y.title))) {
      const l = a.title[0].toUpperCase();
      if (l !== letter) {
        pages.push(`---${l}---`);
        letter = l;
      }
      pages.push(a.slug);
    }
    await mkdir(out, { recursive: true });
    await writeFile(path.join(out, 'meta.json'), JSON.stringify({ title: api.title, pages }, null, 2) + '\n');
    const total = fromSpec + fromHand;
    await writeFile(
      path.join(out, 'index.mdx'),
      [
        '---',
        `title: ${JSON.stringify(api.title)}`,
        `description: ${JSON.stringify(api.lede)}`,
        'kind: "chapter"',
        '---',
        '',
        `Base path \`${api.base}\` · ${total} operations in ${areaList.length} areas: ${fromSpec} from the REST specification (with request and response schemas) and ${fromHand} written by hand (with their summary and path).`,
        '',
        '| Area | Operations |',
        '|---|---|',
        ...[...areaList].filter((a) => a.slug).sort((x, y) => x.title.localeCompare(y.title)).map((a) => `| [${a.title}](${URL_BASE}/api/${api.key}/${a.slug}) | ${a.ops} |`),
        '',
      ].join('\n'),
    );
    summary.push({ api, areas: areaList, ops: total, fromSpec, fromHand });
  }

  // The tab's own front page and its place beside the two editions.
  const total = summary.reduce((n, x) => n + x.ops, 0);
  await writeFile(
    path.join(API_OUT, 'index.mdx'),
    [
      '---',
      'title: "API reference"',
      `description: ${JSON.stringify(`Every operation of the Nexapp SSE controller's two REST APIs: ${total} in all, generated from the code on every change.`)}`,
      'kind: "chapter"',
      '---',
      '',
      '<Cards>',
      ...summary.map((x) => `  <Card title=${JSON.stringify(x.api.title)} href=${JSON.stringify(`${URL_BASE}/api/${x.api.key}`)}>\n    ${x.ops} operations in ${x.areas.length} areas, under \`${x.api.base}\`. ${x.api.lede.replace(/[{}<>]/g, '')}\n  </Card>`),
      '</Cards>',
      '',
      '## Calling the API',
      '',
      '- **Sign in first.** The Management API takes an administrator\'s session (the `zt-session` header from signing in) or an API key from [API keys & docs](/sse/ztna/settings/api-keys-and-docs); the Client API takes the session of a signed-in user or device.',
      '- **Organisation.** A platform administrator acting in one organisation sends its id; everyone else acts in their own.',
      '- **Errors.** An error carries a code in `error.code`; what each means and what to do is in Messages and error codes.',
      '',
      '<small>Operations marked as written by hand carry their summary and path; their request and response fields are described on the console screen that uses them.</small>',
      '',
    ].join('\n'),
  );
  await writeFile(path.join(API_OUT, 'meta.json'), JSON.stringify({ title: 'API', description: 'The REST API reference', icon: 'Code', root: true, pages: ['index', 'management', 'client'] }, null, 2) + '\n');

  // The manual's root lists the API tab after the two editions.
  const rootMeta = path.join(OUT, 'meta.json');
  const root = JSON.parse(await readFile(rootMeta, 'utf8').catch(() => '{"pages":["index","ztna","sse"]}'));
  if (!root.pages.includes('api')) root.pages.push('api');
  await writeFile(rootMeta, JSON.stringify(root, null, 2) + '\n');

  for (const x of summary) console.log(`sse api reference: ${x.api.title}: ${x.ops} operations (${x.fromSpec} from the spec, ${x.fromHand} hand-written) in ${x.areas.length} areas`);
  console.log(`sse api reference: ${total} operations -> ${path.relative(process.cwd(), API_OUT)}`);

  // Every internal link in the whole SSE manual resolves, or the generate fails.
  await import('./check-links.ts');
}

await main();
