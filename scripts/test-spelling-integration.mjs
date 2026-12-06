import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
const app=readFileSync('js/app.js','utf8'),html=readFileSync('index.html','utf8');
assert.match(app,/const spellingProgress\s*=\s*window\.DaryaSpellingProgress\s*;/);
assert.match(app,/spellingProgress\.submit\(/);
assert.match(app,/function startSpelling\(i,review=false\)\s*\{\s*spellingAudio\.stop\(\);/);
assert.match(app,/spellingAudio\.stop\(\);spellingAudio\.cancelSpeech\(\)/);
for(const script of ['spelling.js','spelling-progress.js','spelling-ui.js','spelling-audio.js']){
 const path='./js/islands/'+script;assert.ok(html.indexOf(path)>=0,path+' must be linked');assert.ok(html.indexOf(path)<html.indexOf('./js/app.js'),path+' must load before app.js');
}
console.log('Spelling integration tests passed.');
