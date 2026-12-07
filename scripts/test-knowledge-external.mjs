import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const moduleContext={module:{exports:{}}};
vm.runInNewContext(readFileSync('js/islands/knowledge-external.js','utf8'),moduleContext);
const api=moduleContext.module.exports;
assert.equal(typeof api.create,'function');
let html='',prompt='پرسش',toastMessage='',completed=0,locked=false;
const frameWindow={};
const elements={
 knowledgePrompt:{set textContent(v){prompt=v},get textContent(){return prompt}},
 knowledgePlayArea:{set innerHTML(v){html=v}},
 knowledgeExternalFrame:{contentWindow:frameWindow}
};
const stages=[{file:'sample.html',query:'stage=2',title:'تمرین نمونه'}];
const game=api.create({getElement:id=>elements[id],stages,esc:x=>String(x),toast:x=>toastMessage=x,isLocked:()=>locked,getOrigin:()=>'https://game.example',onComplete:()=>completed++});
assert.equal(game.start(0),true);
assert.equal(prompt,'');
assert.match(html,/games\/knowledge\/sample\.html\?stage=2/);
assert.match(html,/title="تمرین نمونه"/);
assert.equal(game.start(4),false);
assert.match(toastMessage,/پیدا نشد/);
const valid={origin:'https://game.example',source:frameWindow,data:{type:'knowledge-substage-complete'}};
assert.equal(game.handleMessage({...valid,origin:'https://evil.example'}),false);
assert.equal(game.handleMessage({...valid,source:{}}),false);
assert.equal(game.handleMessage({...valid,data:{type:'other'}}),false);
assert.equal(completed,0);
assert.equal(game.handleMessage(valid),true);
assert.equal(completed,1);
locked=true;
assert.equal(game.handleMessage(valid),false);
assert.equal(completed,1);
const app=readFileSync('js/app.js','utf8'),index=readFileSync('index.html','utf8'),sw=readFileSync('sw.js','utf8');
assert.match(app,/function startKnowledgeExternalStage\(n\)\{knowledgeExternalGame\.start\(n\);\}/);
assert.match(app,/knowledgeExternalGame\.handleMessage\(e\)/);
assert.ok(index.indexOf('./js/islands/knowledge-external.js')<index.indexOf('./js/app.js'));
assert.ok(sw.includes('./js/islands/knowledge-external.js'));
console.log('Knowledge external tests passed.');
