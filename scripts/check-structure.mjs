import { readFileSync, existsSync } from 'node:fs';

const html = readFileSync('index.html', 'utf8');
const sw = readFileSync('sw.js', 'utf8');

const checks = [
  ['main stylesheet is linked', /<link[^>]+href=["']\.\/css\/app\.css["']/i.test(html)],
  ['audio system is linked before main script', /<script[^>]+src=["']\.\/js\/systems\/island-audio\.js["'][^>]*>\s*<\/script>\s*<script[^>]+src=["']\.\/js\/app\.js["']/i.test(html)],
  ['backup system is linked before main script', /<script[^>]+src=["']\.\/js\/systems\/backup\.js["'][^>]*>\s*<\/script>\s*<script[^>]+src=["']\.\/js\/app\.js["']/i.test(html)],
  ['main script is linked', /<script[^>]+src=["']\.\/js\/app\.js["']/i.test(html)],
  ['stylesheet exists', existsSync('css/app.css')],
  ['main script exists', existsSync('js/app.js')],
  ['audio system exists', existsSync('js/systems/island-audio.js')],
  ['backup system exists', existsSync('js/systems/backup.js')],
  ['stylesheet is cached by service worker', /['"]\.\/css\/app\.css['"]/.test(sw)],
  ['main script is cached by service worker', /['"]\.\/js\/app\.js['"]/.test(sw)],
  ['audio system is cached by service worker', /['"]\.\/js\/systems\/island-audio\.js['"]/.test(sw)],
  ['backup system is cached by service worker', /['"]\.\/js\/systems\/backup\.js['"]/.test(sw)],
  ['no inline style blocks remain in app shell', !/<style\b/i.test(html)],
];

let failed = false;
for (const [label, passed] of checks) {
  console.log(`${passed ? 'PASS' : 'FAIL'} ${label}`);
  if (!passed) failed = true;
}
if (failed) process.exit(1);
