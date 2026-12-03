// Copy non-TS theme assets (CSS modules) from src/theme to lib/theme.
import {cpSync, readdirSync, statSync} from 'node:fs';
import {join} from 'node:path';

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (p.endsWith('.css')) cpSync(p, p.replace(/^src/, 'lib'));
  }
}
walk('src/theme');
