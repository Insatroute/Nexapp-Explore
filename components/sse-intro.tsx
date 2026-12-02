/**
 * The Nexapp SSE manual's introduction pieces (owner, 3 Dec 2026: "update the introduction", with the
 * www.nexapp.co.in/products/sse-ztna/ page and its "Six services. One identity-first policy." figure):
 *
 *   <SseHero />                       the platform in one line, as the product page opens
 *   <SseServiceMap edition="ztna" />  who connects → one identity-first policy → what they reach
 *   <SseServices edition="ztna" />    the six services, one card each
 *
 * `edition` greys what the ZTNA edition does not include. Colours are the manual's tokens
 * (manual.css), so light and dark both follow the theme switch.
 */
import type { ComponentType, SVGProps } from 'react';
import { Bot, Building2, Cloud, Globe, Laptop, Server, Users, Layers } from 'lucide-react';

type Edition = 'ztna' | 'sse';
type Icon = ComponentType<SVGProps<SVGSVGElement>>;

const SERVICES: { key: string; name: string; text: string; ztna: boolean }[] = [
  { key: 'ztna', name: 'ZTNA', text: 'Access to one application at a time, by identity and device posture, so a stolen password on its own opens nothing.', ztna: true },
  { key: 'swg', name: 'SWG', text: 'Safe web access for every user: in the office, at home or travelling.', ztna: false },
  { key: 'casb', name: 'CASB', text: 'See every cloud app in use, and control what people do in it.', ztna: false },
  { key: 'dlp', name: 'DLP', text: 'Stops customer and company data leaving through uploads, cloud apps, AI prompts and devices.', ztna: false },
  { key: 'fwaas', name: 'FWaaS', text: 'One firewall policy for every remote user and site, from the cloud.', ztna: false },
  { key: 'sandbox', name: 'Sandbox', text: 'Unknown files are opened in isolation first, before they can reach a device.', ztna: false },
];

const WHO: [string, Icon][] = [['Remote users', Users], ['Branches', Building2], ['Managed devices', Laptop], ['AI agents', Bot]];
const WHAT: [string, Icon][] = [['Cloud apps', Cloud], ['Internet', Globe], ['Private apps', Server], ['Public cloud', Layers]];

/** The platform in one line, the way the product page opens. */
export function SseHero() {
  return (
    <div className="mn-hero not-prose">
      <p className="mn-hero__eyebrow">
        <span className="mn-hero__bar" aria-hidden /> Nexapp SSE, the security edge of AI-powered SASE
      </p>
      <p className="mn-hero__title">
        Six services. <span>One identity-first policy.</span>
      </p>
      <p className="mn-hero__lede">
        Every decision starts with who is asking: the user, their device or an AI agent. You write the rule once, and access, web,
        cloud app, data and firewall security all enforce it, so there are no gaps between products and no rules to keep in sync.
      </p>
      <ul className="mn-hero__chips" aria-label="What it covers">
        {['Zero trust', 'ZTNA', 'SWG', 'CASB', 'DLP', 'FWaaS', 'Sandbox', 'AI security'].map((c) => (
          <li key={c} className={c === 'AI security' ? 'is-accent' : undefined}>{c}</li>
        ))}
      </ul>
    </div>
  );
}

// The figure's geometry: a 1000 × 440 board; four boxes each side, a ring of six in the middle.
const ROWS = [62, 152, 242, 332];
const BOX = { w: 186, h: 48 };
const C = { x: 500, y: 205 };
const PILLS: [number, number][] = [[500, 92], [604, 146], [604, 264], [500, 318], [396, 264], [396, 146]];

/** Who connects, the one policy in the middle, and what they reach (the product page's figure). */
export function SseServiceMap({ edition = 'sse' }: { edition?: Edition }) {
  const off = (s: (typeof SERVICES)[number]) => edition === 'ztna' && !s.ztna;
  return (
    <figure className="mn-smap not-prose">
      <svg viewBox="0 0 1000 440" role="img" aria-labelledby="mn-smap-t" className="mn-smap__svg">
        <title id="mn-smap-t">
          Remote users, branches, managed devices and AI agents connect through one identity-first policy, enforced by ZTNA, SWG,
          CASB, DLP, FWaaS and Sandbox, to reach cloud apps, the internet, private apps and public cloud.
        </title>
        {ROWS.map((y, i) => (
          <g key={`l${i}`}>
            <path className="mn-smap__in" d={`M ${40 + BOX.w} ${y + BOX.h / 2} C 300 ${y + BOX.h / 2}, 300 ${C.y}, ${C.x - 168} ${C.y}`} />
            <path className="mn-smap__out" d={`M ${C.x + 168} ${C.y} C 700 ${C.y}, 700 ${y + BOX.h / 2}, ${1000 - 40 - BOX.w} ${y + BOX.h / 2}`} />
          </g>
        ))}
        <circle cx={C.x} cy={C.y} r={168} className="mn-smap__ring" />
        <circle cx={C.x} cy={C.y} r={150} className="mn-smap__disc" />
        {SERVICES.map((s, i) => (
          <g key={s.key} className={off(s) ? 'mn-smap__pill is-off' : 'mn-smap__pill'}>
            <rect x={PILLS[i][0] - 46} y={PILLS[i][1] - 16} width={92} height={32} rx={16} />
            <text x={PILLS[i][0]} y={PILLS[i][1] + 5} textAnchor="middle">{s.name}</text>
          </g>
        ))}
        <circle cx={C.x} cy={C.y} r={46} className="mn-smap__core" />
        <text x={C.x} y={C.y - 3} textAnchor="middle" className="mn-smap__coret">Identity</text>
        <text x={C.x} y={C.y + 16} textAnchor="middle" className="mn-smap__coret is-accent">first</text>
        {WHO.map(([label, I], i) => (
          <g key={label} className="mn-smap__box">
            <rect x={40} y={ROWS[i]} width={BOX.w} height={BOX.h} rx={10} />
            <I x={56} y={ROWS[i] + 15} width={18} height={18} className="mn-smap__ico" />
            <text x={84} y={ROWS[i] + 29}>{label}</text>
          </g>
        ))}
        {WHAT.map(([label, I], i) => (
          <g key={label} className="mn-smap__box">
            <rect x={1000 - 40 - BOX.w} y={ROWS[i]} width={BOX.w} height={BOX.h} rx={10} />
            <I x={1000 - 40 - BOX.w + 16} y={ROWS[i] + 15} width={18} height={18} className="mn-smap__ico" />
            <text x={1000 - 40 - BOX.w + 44} y={ROWS[i] + 29}>{label}</text>
          </g>
        ))}
        <text x={133} y={418} textAnchor="middle" className="mn-smap__cap">Who connects</text>
        <text x={500} y={418} textAnchor="middle" className="mn-smap__cap">Identity-first policy · post-quantum TLS 1.3</text>
        <text x={867} y={418} textAnchor="middle" className="mn-smap__cap">What they reach</text>
      </svg>
      {/* At phone width the board would be too small to read: the same figure as three short lists. */}
      <div className="mn-smap__narrow">
        <p className="mn-smap__cap">Who connects</p>
        <ul>{WHO.map(([l, I]) => <li key={l}><I width={16} height={16} aria-hidden />{l}</li>)}</ul>
        <p className="mn-smap__cap">Identity-first policy</p>
        <ul className="mn-smap__nsvc">{SERVICES.map((s) => <li key={s.key} className={off(s) ? 'is-off' : undefined}>{s.name}</li>)}</ul>
        <p className="mn-smap__cap">What they reach</p>
        <ul>{WHAT.map(([l, I]) => <li key={l}><I width={16} height={16} aria-hidden />{l}</li>)}</ul>
      </div>
      {edition === 'ztna' ? (
        <figcaption>This edition includes ZTNA. The services shown in grey come with the SSE edition.</figcaption>
      ) : null}
    </figure>
  );
}

/** The six services, one card each, with what each does in a sentence. */
export function SseServices({ edition = 'sse' }: { edition?: Edition }) {
  return (
    <div className="mn-svcs not-prose">
      {SERVICES.map((s) => {
        const off = edition === 'ztna' && !s.ztna;
        return (
          <div key={s.key} className={off ? 'mn-svc is-off' : 'mn-svc'}>
            <p className="mn-svc__name">
              {s.name}
              {off ? <span className="mn-svc__tag">SSE edition</span> : null}
            </p>
            <p className="mn-svc__text">{s.text}</p>
          </div>
        );
      })}
    </div>
  );
}
