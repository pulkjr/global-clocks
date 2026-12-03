// End-to-end smoke test: install the packed plugin into a fresh Docusaurus
// site, configure it, build, and check the navbar globe is server-rendered.
//
// Usage: node scripts/smoke-test.mjs <path-to-plugin.tgz> [workdir]
import {execSync} from 'node:child_process';
import {existsSync, mkdtempSync, readFileSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, resolve} from 'node:path';

const tarball = resolve(process.argv[2] ?? '');
if (!process.argv[2] || !existsSync(tarball)) {
  console.error('Usage: node scripts/smoke-test.mjs <path-to-plugin.tgz> [workdir]');
  process.exit(1);
}
const workdir = resolve(process.argv[3] ?? mkdtempSync(join(tmpdir(), 'wc-smoke-')));
const site = join(workdir, 'site');
const run = (cmd, cwd = site) => {
  console.log(`$ ${cmd}`);
  execSync(cmd, {cwd, stdio: 'inherit'});
};

run('npx --yes create-docusaurus@3 site classic --typescript --skip-install', workdir);
run('npm install --no-audit --no-fund');
run(`npm install --no-audit --no-fund ${JSON.stringify(tarball)}`);

const configPath = join(site, 'docusaurus.config.ts');
let config = readFileSync(configPath, 'utf8');
config = config.replace(
  '  presets: [',
  `  plugins: [
    ['docusaurus-plugin-world-clock', {
      clocks: [
        {label: 'SD-DC1 (San Diego)', timeZone: 'America/Los_Angeles'},
        {label: 'Tokyo', timeZone: 'Asia/Tokyo'},
      ],
    }],
  ],
  presets: [`,
);
config = config.replace(
  /(navbar:\s*{[\s\S]*?items:\s*\[)/,
  `$1\n        {type: 'custom-worldClock', position: 'right'},`,
);
if (!config.includes("'custom-worldClock'") || !config.includes('docusaurus-plugin-world-clock')) {
  throw new Error('Could not patch docusaurus.config.ts; the create-docusaurus template may have changed.');
}
writeFileSync(configPath, config);

run('npx tsc --noEmit');
run('npx docusaurus build');

const html = readFileSync(join(site, 'build', 'index.html'), 'utf8');
if (!html.includes('aria-label="World Clock"')) {
  throw new Error('Built index.html has no World Clock navbar button.');
}
console.log('Smoke test passed: World Clock button rendered in the navbar.');
