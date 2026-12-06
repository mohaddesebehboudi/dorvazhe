(function(root){'use strict';
function create(config){const {$,document,fa,shuffle,isLocked,onCorrect,onProgressUpdate,save,finishStage,onWrong,setTimeoutFn=setTimeout,random=Math.random}=config;
function start(target){if(target!=='آ'&&target!=='ا')return false;
$('knowledgePrompt').innerHTML=target==='آ'?'همه‌ی <strong class="alef-a">آ</strong> ها را پیدا کن.':'همه‌ی <strong class="alef-e">ا</strong> ها را پیدا کن.';
const other=target==='آ'?'ا':'آ',count=4+Math.floor(random()*2),letters=[];
for(let i=0;i<count;i++)letters.push(target);for(let i=0;i<5;i++)letters.push(other);
const extras=['ب','م','ن','د'];while(letters.length<16)letters.push(extras[Math.floor(random()*extras.length)]);
$('knowledgePlayArea').innerHTML='<div class="alef-hunt"><div class="alef-hunt-grid" id="knowledgeAlefGrid"></div><div class="alef-hunt-count" id="knowledgeAlefCount">باقی‌مانده: '+fa(count)+'</div></div>';
const grid=$('knowledgeAlefGrid');let left=count;
shuffle(letters).forEach(letter=>{const btn=document.createElement('button');btn.type='button';btn.className='alef-hunt-cell';btn.textContent=letter;
btn.onclick=()=>{if(isLocked()||btn.disabled)return;if(letter===target){btn.disabled=true;btn.classList.add('found');left--;onCorrect();onProgressUpdate(count-left,count);save();$('knowledgeAlefCount').textContent=left?'باقی‌مانده: '+fa(left):'';if(!left)finishStage();}
else{onWrong();btn.classList.add('miss');$('knowledgeFeedback').textContent='این حرف «'+letter+'» است؛ دنبال «'+target+'» بگرد.';$('knowledgeFeedback').className='feedback soft';setTimeoutFn(()=>btn.classList.remove('miss'),450);}};
grid.append(btn);});return true;}
return Object.freeze({start});}
const api=Object.freeze({create});root.DaryaKnowledgeAlefFind=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
