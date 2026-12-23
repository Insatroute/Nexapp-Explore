/**
 * npm run kb:platform -- <command>
 *
 * Registers platforms that integrate with the KB and manages their Integration Keys.
 * All the logic is in lib/integration/cli.ts; this file only connects it to the
 * terminal. Run with --help for the commands.
 */
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { run } from '../lib/integration/cli.ts';

/** Reads the key for `verify`: piped stdin in full, or one line typed without echo. */
async function readSecret(): Promise<string> {
  if (!process.stdin.isTTY) {
    const chunks: Buffer[] = [];
    for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
    return Buffer.concat(chunks).toString('utf8');
  }
  process.stderr.write('Paste the Integration Key, then press Enter (it is not shown): ');
  const silent = new Writable({ write: (_chunk, _enc, done) => done() });
  const rl = createInterface({ input: process.stdin, output: silent, terminal: true });
  const line = await new Promise<string>((done) => rl.once('line', done));
  rl.close();
  process.stderr.write('\n');
  return line;
}

process.exitCode = await run(process.argv.slice(2), {
  env: process.env,
  cwd: process.cwd(),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  readSecret,
});
