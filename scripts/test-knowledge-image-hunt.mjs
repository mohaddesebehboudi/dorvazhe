import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync('js/islands/knowledge-image-hunt.js','utf8');
const context={module:{exports:{}}};vm.runInNewContext(source,context);
const api=context.module.exports;
assert.equal(api.questions.length,10);
for(const q of api.questions){assert.ok(q.letter);assert.ok(q.word);assert.ok(q.options.includes(q.word));for(const word of q.options)assert.ok(api.art[word], 'Missing illustration for '+word);}
assert.equal(typeof api.create,'function');
let missingMessage='';const instance=api.create({$:()=>({}),document:{},shuffle:x=>x,esc:String,isLocked:()=>false,onCorrect(){},onProgressUpdate(){},save(){},finishStage(){},onWrong(){},toast:m=>missingMessage=m});
instance.start(999);assert.equal(missingMessage,'محتوای این مرحله پیدا نشد.');
const app=readFileSync('js/app.js','utf8'),html=readFileSync('index.html','utf8'),sw=readFileSync('sw.js','utf8');
assert.match(app,/DaryaKnowledgeImageHunt\.create/);assert.ok(html.indexOf('./js/islands/knowledge-image-hunt.js')<html.indexOf('./js/app.js'));assert.ok(sw.includes('./js/islands/knowledge-image-hunt.js'));
console.log('Knowledge image hunt tests passed.');
