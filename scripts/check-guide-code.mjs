// Proves that the code in a guide works when a reader copies it.
//   node scripts/check-guide-code.mjs [slug ...]
// A fenced block whose first line is ```ts file=name.ts is saved as that file. Blocks with the same file name are joined in the
// order they appear in the guide. Each guide listed in scripts/guide-code-checks.json is then run once per entry: "pass" needs exit
// code 0, "fail" needs exactly "failed" failing tests. The check installs @playwright/test into a temporary folder and uses the
// browsers Playwright already has. Run it for any new guide that has runnable code, and add the guide to the JSON file.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const config = JSON.parse(readFileSync(join(root, 'scripts/guide-code-checks.json'), 'utf8'));
const only = process.argv.slice(2);

export function extractFiles(markdown) {
  const files = new Map();
  const lines = markdown.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const open = lines[i].match(/^```\w*\s+file=(\S+)\s*$/);
    if (!open) continue;
    const body = [];
    for (i++; i < lines.length && !lines[i].startsWith('```'); i++) body.push(lines[i]);
    files.set(open[1], [...(files.get(open[1]) ?? []), body.join('\n')]);
  }
  return new Map([...files].map(([name, parts]) => [name, parts.join('\n\n') + '\n']));
}

const work = join(tmpdir(), 'molar-guide-code-check');
mkdirSync(work, { recursive: true });
writeFileSync(join(work, 'package.json'), '{"name":"guide-code-check","private":true,"type":"module"}\n');
const run = (cmd, args, options = {}) => spawnSync(cmd, args, { encoding: 'utf8', ...options });
if (!existsSync(join(work, 'node_modules/@playwright/test'))) {
  const installed = run('npm', ['install', '--no-audit', '--no-fund', `@playwright/test@${config.playwright}`], { cwd: work });
  if (installed.status !== 0) { console.error(installed.stderr); process.exit(2); }
}

let bad = 0;
const slugs = Object.keys(config.guides).filter(slug => !only.length || only.includes(slug));
const listed = new Set(Object.keys(config.guides));
for (const file of readdirSync(join(root, 'content/guides')).filter(f => f.endsWith('.md'))) {
  const slug = file.replace(/\.md$/, '');
  if (!listed.has(slug) && extractFiles(readFileSync(join(root, 'content/guides', file), 'utf8')).size) {
    console.log(`NOT CHECKED  ${slug}: has file= code blocks but is not listed in scripts/guide-code-checks.json`);
    bad++;
  }
}
for (const slug of slugs) {
  const dir = join(work, slug);
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const files = extractFiles(readFileSync(join(root, 'content/guides', `${slug}.md`), 'utf8'));
  if (!files.size) { console.log(`FAIL  ${slug}: no file= blocks found`); bad++; continue; }
  for (const [name, text] of files) writeFileSync(join(dir, name), text);
  for (const entry of config.guides[slug]) {
    const label = `${slug} ${Object.entries(entry.env).map(([k, v]) => `${k}=${v}`).join(' ')}`;
    const result = run(join(work, 'node_modules/.bin/playwright'), ['test', '--reporter=json'], { cwd: dir, env: { ...process.env, ...entry.env, NODE_OPTIONS: '--no-deprecation' }, maxBuffer: 1 << 26 });
    let stats;
    try { stats = JSON.parse(result.stdout).stats; } catch { console.log(`FAIL  ${label}: Playwright gave no result\n${result.stderr}`); bad++; continue; }
    const failed = stats.unexpected;
    const ok = entry.expect === 'pass' ? result.status === 0 && stats.expected > 0 : failed === entry.failed;
    console.log(`${ok ? 'ok  ' : 'FAIL'}  ${label}: expected ${entry.expect === 'pass' ? 'all pass' : `${entry.failed} failing`}, got ${stats.expected} passed, ${failed} failed`);
    if (!ok) bad++;
  }
}
process.exit(bad ? 1 : 0);
