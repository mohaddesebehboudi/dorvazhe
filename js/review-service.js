(function(g){'use strict';
function mistakeKeys(map){if(!map||typeof map!=='object'||Array.isArray(map))return [];return Object.keys(map).filter(k=>map[k]&&typeof map[k]==='object'&&!Array.isArray(map[k]));}
function shuffle(items,random=Math.random){const out=Array.isArray(items)?items.slice():[];for(let i=out.length-1;i>0;i--){const raw=Number(random()),j=Math.max(0,Math.min(i,Math.floor((Number.isFinite(raw)?raw:0)*(i+1))));[out[i],out[j]]=[out[j],out[i]];}return out;}
function takeNext(queue){return Array.isArray(queue)&&queue.length?queue.shift():null;}
function createController(d){let queue=[],active=false;const doc=d.getDocument(),el=d.getElement;
function setMode(v){active=!!v;d.onModeChange?.(active);doc.body.classList.toggle('random-review-active',active);}
function setTab(tab){const random=tab==='random';el('randomReviewPanel').hidden=!random;el('mistakesReviewPanel').hidden=random;el('randomReviewTab').classList.toggle('primary',random);el('mistakesReviewTab').classList.toggle('primary',!random);}
function labelFor(key){const labels=d.getLabels(),prefix=Object.keys(labels).find(p=>key.startsWith(p));const id=Number(prefix?key.slice(prefix.length):key.replace(/^word_/,''));const config=prefix?labels[prefix]:labels.word_;const index=config[1].indexOf(id);return config[0]+' · مرحله '+d.fa(index>=0?index+1:id+1);}
function render(){setMode(false);setTab('mistakes');const keys=mistakeKeys(d.getMistakes());el('reviewList').innerHTML=keys.length?'<div class="stage-list">'+keys.map(k=>'<button class="stage" type="button" data-review="'+d.escape(k)+'">🔁 '+d.escape(labelFor(k))+'</button>').join('')+'</div>':'<p class="notice">فعلاً تمرینی برای مرور نداری.</p>';doc.querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>startItem(b.dataset.review));const n=d.getRandomItems().length;el('randomReviewInfo').textContent=n?d.fa(n)+' تمرین مستقل برای مرور آماده است.':'هنوز تمرین مستقلی برای مرور تعریف نشده است.';}
function startItem(key){if(key.startsWith('bonus_')){d.startRandomItem(key);return;}d.startMistake(key);}
function cancelRandom(){queue=[];setMode(false);}
function nextRandom(){const key=takeNext(queue);if(key===null){cancelRandom();d.onRandomComplete?.();return null;}d.startRandomItem(key);return key;}
function startRandom(){const items=d.getRandomItems();if(!Array.isArray(items)||!items.length){d.toast('هنوز تمرین مستقلی برای مرور تصادفی وجود ندارد.');return false;}queue=shuffle(items);setMode(true);nextRandom();return true;}
el('randomReviewTab').onclick=()=>setTab('random');el('mistakesReviewTab').onclick=()=>setTab('mistakes');
return Object.freeze({render,setTab,startItem,startRandom,nextRandom,cancelRandom,isRandomActive:()=>active,remaining:()=>queue.slice()});}
g.DPReview=Object.freeze({mistakeKeys,shuffle,takeNext,createController});
})(window);