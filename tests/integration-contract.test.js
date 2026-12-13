const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');

const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
const app=fs.readFileSync(path.join(root,'js/app.js'),'utf8');

test('all local JavaScript entry points are precached and loaded before app.js',()=>{
 const scripts=[...html.matchAll(/<script src=["']([^"']+)["']/g)].map(match=>match[1]).filter(src=>src.startsWith('./js/'));
 assert.ok(scripts.length>0);
 const appIndex=scripts.indexOf('./js/app.js');
 assert.notEqual(appIndex,-1);
 for(const src of scripts){
  assert.ok(fs.existsSync(path.join(root,src.slice(2))),`missing script asset: ${src}`);
  assert.ok(sw.includes(`'${src}'`),`script not included in service-worker precache: ${src}`);
 }
 const required=['./js/utils.js','./js/storage.js','./js/progress-repository.js','./js/review-service.js','./js/island-controller.js','./js/spelling-controller.js','./js/knowledge-controller.js','./js/word-building-controller.js','./js/sentence-building-controller.js','./js/combination-controller.js','./js/audio-service.js'];
 for(const src of required)assert.ok(scripts.indexOf(src)>=0&&scripts.indexOf(src)<appIndex,`dependency must load before app.js: ${src}`);
});

test('application composition root instantiates all island controllers',()=>{
 for(const api of ['DPIslands','DPSpelling','DPKnowledge','DPCombination','DPWordBuilding','DPSentenceBuilding','DPReview','DPAudio','DPProgress']){
  assert.ok(api==='DPProgress'?app.includes('DPProgress.create'):app.includes(`window.${api}.create`)||app.includes(`window.${api}.createController`),`missing composition for ${api}`);
 }
});

test('PWA shell cache has an explicit versioned cache name',()=>{
 assert.match(sw,/const CACHE_NAME='daryaye-parsi-pwa-v[0-9]+';/);
});
