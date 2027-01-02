import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pick, dayOfYear } from '../src/components/suggestData.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const pub = path.join(here, '..', 'public', 'suggest');
const acct = process.env.CF_ACCT;
const tok = process.env.CF_TOK;
if (!acct || !tok) { console.log('missing CF_ACCT / CF_TOK'); process.exit(1); }
const days = Math.max(1, parseInt(process.argv[2] || '7', 10));
const start = dayOfYear();
const url = 'https://api.cloudflare.com/client/v4/accounts/' + acct + '/ai/run/@cf/black-forest-labs/flux-1-schnell';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
let made = 0;
let failed = 0;
for (let k = 0; k < days; k++) {
  let day = start + k;
  if (day > 366) day -= 366;
  for (const c of pick(day)) {
    const dir = path.join(pub, c.kind.toLowerCase());
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, day + '.jpg');
    if (fs.existsSync(file) && fs.statSync(file).size > 20000) continue;
    let ok = false;
    for (let t = 1; t <= 3 && !ok; t++) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: c.prompt, steps: 8 }),
        });
        const j = await res.json();
        if (!j.result || !j.result.image) throw new Error(JSON.stringify(j.errors || j).slice(0, 160));
        fs.writeFileSync(file, Buffer.from(j.result.image, 'base64'));
        ok = true;
        made++;
        console.log('saved ' + c.kind + ' day ' + day + ' - ' + c.title);
      } catch (e) {
        console.log('retry ' + c.kind + ' day ' + day + ' try ' + t + ': ' + e.message);
        await wait(4000);
      }
    }
    if (!ok) failed++;
  }
}
console.log('done. new pictures: ' + made + ', failed: ' + failed);