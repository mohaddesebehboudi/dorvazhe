(function(root){'use strict';
function create(config){
 const {getElement,stages,esc,toast,isLocked,getOrigin,onComplete}=config;
 if(typeof getElement!=='function'||!Array.isArray(stages)||typeof isLocked!=='function'||typeof getOrigin!=='function'||typeof onComplete!=='function')throw new TypeError('External knowledge game dependencies are required');
 function start(index){
  const stage=stages[index];
  if(!stage){toast('فایل این بخش از بازی پیدا نشد.');return false;}
  getElement('knowledgePrompt').textContent='';
  getElement('knowledgePlayArea').innerHTML='<div class="knowledge-external-wrap"><div class="knowledge-external-title">🎮 '+esc(stage.title)+'</div><iframe id="knowledgeExternalFrame" class="knowledge-external-frame" src="games/knowledge/'+stage.file+'?'+stage.query+'" title="'+esc(stage.title)+'" allow="autoplay; fullscreen" loading="eager"></iframe><div class="knowledge-external-actions"><span>با کامل‌شدن تمرین، مرحله به‌صورت خودکار ثبت می‌شود.</span></div></div>';
  return true;
 }
 function handleMessage(event){
  const frame=getElement('knowledgeExternalFrame');
  if(event.origin!==getOrigin()||!frame||event.source!==frame.contentWindow||!event.data||event.data.type!=='knowledge-substage-complete'||isLocked())return false;
  onComplete();return true;
 }
 return Object.freeze({start,handleMessage});
}
const api=Object.freeze({create});root.DaryaKnowledgeExternal=api;
if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
