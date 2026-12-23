/**
 * npm run kb:user -- <command>
 *
 * Manages the Knowledge Base sign-in accounts. All the logic is in lib/accounts/cli.ts;
 * this file only connects it to the terminal. Run with --help for the commands.
 */
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { runUserCli } from '../lib/accounts/cli.ts';

async function typed(prompt: string): Promise<string> {
  process.stderr.write(`${prompt}: `);
  const silent = new Writable({ write: (_chunk, _enc, done) => done() });
  const rl = createInterface({ input: process.stdin, output: silent, terminal: true });
  const line = await new Promise<string>((done) => rl.once('line', done));
  rl.close();
  process.stderr.write('\n');
  return line;
}

/** Typed twice without echo, or piped on stdin (one line). */
async function readPassword(prompt: string): Promise<string | undefined> {
  if (!process.stdin.isTTY) {
    const chunks: Buffer[] = [];
    for await (const chunk of process.stdin) chunks.push(chunk as Buffer);
    return Buffer.concat(chunks).toString('utf8').replace(/\r?\n$/, '');
  }
  const first = await typed(`${prompt} (not shown)`);
  const second = await typed('Type it again');
  return first === second ? first : undefined;
}

process.exitCode = await runUserCli(process.argv.slice(2), {
  env: process.env,
  cwd: process.cwd(),
  stdout: (text) => process.stdout.write(text),
  stderr: (text) => process.stderr.write(text),
  readPassword,
});
