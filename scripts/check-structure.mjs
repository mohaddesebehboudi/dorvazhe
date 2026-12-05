import { readFileSync, existsSync } from 'node:fs';

const html = readFileSync('index.html', 'utf8');
const sw = readFileSync('sw.js', 'utf8');

const checks = [
  ['main stylesheet is linked', /<link[^>]+href=["']\.\/css\/app\.css["']/i.test(html)],
  ['audio system is linked before main script', html.indexOf('./js/systems/island-audio.js') >= 0 && html.indexOf('./js/systems/island-audio.js') < html.indexOf('./js/app.js')],
  ['review model is linked before main script', html.indexOf('./js/systems/review-model.js') >= 0 && html.indexOf('./js/systems/review-model.js') < html.indexOf('./js/app.js')],
  ['statistics system is linked before main script', html.indexOf('./js/systems/statistics.js') >= 0 && html.indexOf('./js/systems/statistics.js') < html.indexOf('./js/app.js')],
  ['mistake review system is linked before main script', html.indexOf('./js/systems/mistake-review.js') >= 0 && html.indexOf('./js/systems/mistake-review.js') < html.indexOf('./js/app.js')],
  ['storage system is linked before main script', html.indexOf('./js/systems/storage.js') >= 0 && html.indexOf('./js/systems/storage.js') < html.indexOf('./js/app.js')],
  ['backup system is linked before main script', html.indexOf('./js/systems/backup.js') >= 0 && html.indexOf('./js/systems/backup.js') < html.indexOf('./js/app.js')],
  ['word-building UI is linked before main script', html.indexOf('./js/islands/word-building-ui.js') >= 0 && html.indexOf('./js/islands/word-building-ui.js') < html.indexOf('./js/app.js')],
  ['word-building progress service is linked before main script', html.indexOf('./js/islands/word-building-progress.js') >= 0 && html.indexOf('./js/islands/word-building-progress.js') < html.indexOf('./js/app.js')],
  ['word-building island is linked before main script', html.indexOf('./js/islands/word-building.js') >= 0 && html.indexOf('./js/islands/word-building.js') < html.indexOf('./js/app.js')],
  ['sentence-building UI module is linked before main script', html.indexOf('./js/islands/sentence-building-ui.js') >= 0 && html.indexOf('./js/islands/sentence-building-ui.js') < html.indexOf('./js/app.js')],
  ['sentence-building progress module is linked before main script', html.indexOf('./js/islands/sentence-building-progress.js') >= 0 && html.indexOf('./js/islands/sentence-building-progress.js') < html.indexOf('./js/app.js')],
  ['sentence-building module is linked before main script', html.indexOf('./js/islands/sentence-building.js') >= 0 && html.indexOf('./js/islands/sentence-building.js') < html.indexOf('./js/app.js')],
  ['combination island module is linked before main script', html.indexOf('./js/islands/combination.js') >= 0 && html.indexOf('./js/islands/combination.js') < html.indexOf('./js/app.js')],
  ['combination UI module is linked before main script', html.indexOf('./js/islands/combination-ui.js') >= 0 && html.indexOf('./js/islands/combination-ui.js') < html.indexOf('./js/app.js')],
  ['main script is linked', /<script[^>]+src=["']\.\/js\/app\.js["']/i.test(html)],
  ['stylesheet exists', existsSync('css/app.css')],
  ['sentence-building UI module exists', existsSync('js/islands/sentence-building-ui.js')],
  ['sentence-building UI factory is exported', readFileSync('js/islands/sentence-building-ui.js', 'utf8').includes('function create(config)')],
  ['sentence-building progress module exists', existsSync('js/islands/sentence-building-progress.js')],
  ['sentence-building progress API is exported', readFileSync('js/islands/sentence-building-progress.js', 'utf8').includes('function submit(config)')],
  ['combination island module exists', existsSync('js/islands/combination.js')],
  ['combination island factory is exported', readFileSync('js/islands/combination.js', 'utf8').includes('function create(config = {})')],
  ['combination UI module exists', existsSync('js/islands/combination-ui.js')],
  ['combination UI factory is exported', readFileSync('js/islands/combination-ui.js', 'utf8').includes('function create(config = {})')],
  ['sentence-building module exists', existsSync('js/islands/sentence-building.js')],
  ['sentence-building data API is exported', readFileSync('js/islands/sentence-building.js', 'utf8').includes('function createStageOrder()')],
  ['word-building progress module exists', existsSync('js/islands/word-building-progress.js')],
  ['word-building progress API is exported', readFileSync('js/islands/word-building-progress.js', 'utf8').includes('function submit(config)')],
  ['word-building UI module exists', existsSync('js/islands/word-building-ui.js')],
  ['word-building UI factory is exported', readFileSync('js/islands/word-building-ui.js', 'utf8').includes('function create(config)')],
  ['word-building island module exists', existsSync('js/islands/word-building.js')],
  ['word-building interaction helpers are exported', /placeTile[\s\S]*isCorrectAnswer/.test(readFileSync('js/islands/word-building.js', 'utf8'))],
  ['main script exists', existsSync('js/app.js')],
  ['audio system exists', existsSync('js/systems/island-audio.js')],
  ['backup system exists', existsSync('js/systems/backup.js')],
  ['storage system exists', existsSync('js/systems/storage.js')],
  ['mistake review system exists', existsSync('js/systems/mistake-review.js')],
  ['review model exists', existsSync('js/systems/review-model.js')],
  ['statistics system exists', existsSync('js/systems/statistics.js')],
  ['stylesheet is cached by service worker', /['"]\.\/css\/app\.css['"]/.test(sw)],
  ['word-building progress module is cached by service worker', /['"]\.\/js\/islands\/word-building-progress\.js['"]/.test(sw)],
  ['word-building UI module is cached by service worker', /['"]\.\/js\/islands\/word-building-ui\.js['"]/.test(sw)],
  ['word-building island module is cached by service worker', /['"]\.\/js\/islands\/word-building\.js['"]/.test(sw)],
  ['sentence-building progress module is cached by service worker', /['"]\.\/js\/islands\/sentence-building-progress\.js['"]/.test(sw)],
  ['sentence-building UI module is cached by service worker', /['"]\.\/js\/islands\/sentence-building-ui\.js['"]/.test(sw)],
  ['combination island module is cached by service worker', /['"]\.\/js\/islands\/combination\.js['"]/.test(sw)],
  ['combination UI module is cached by service worker', /['"]\.\/js\/islands\/combination-ui\.js['"]/.test(sw)],
  ['sentence-building module is cached by service worker', /['"]\.\/js\/islands\/sentence-building\.js['"]/.test(sw)],
  ['main script is cached by service worker', /['"]\.\/js\/app\.js['"]/.test(sw)],
  ['audio system is cached by service worker', /['"]\.\/js\/systems\/island-audio\.js['"]/.test(sw)],
  ['backup system is cached by service worker', /['"]\.\/js\/systems\/backup\.js['"]/.test(sw)],
  ['storage system is cached by service worker', /['"]\.\/js\/systems\/storage\.js['"]/.test(sw)],
  ['mistake review system is cached by service worker', /['"]\.\/js\/systems\/mistake-review\.js['"]/.test(sw)],
  ['review model is cached by service worker', /['"]\.\/js\/systems\/review-model\.js['"]/.test(sw)],
  ['statistics system is cached by service worker', /['"]\.\/js\/systems\/statistics\.js['"]/.test(sw)],
  ['no inline style blocks remain in app shell', !/<style\b/i.test(html)],
];

let failed = false;
for (const [label, passed] of checks) {
  console.log(`${passed ? 'PASS' : 'FAIL'} ${label}`);
  if (!passed) failed = true;
}
if (failed) process.exit(1);
