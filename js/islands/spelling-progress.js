(function(root){'use strict';
 function submit({typed,target,normalize,state,stageId,reviewMode=false,attempts=0,recordReviewMistake=()=>{},resolveReviewMistake=()=>{},markPearlFailure=()=>{},save=()=>{}}){
  if(typeof normalize!=='function')throw new TypeError('normalize callback is required');
  state.stats.attempts++;const mistakeId='spelling_'+stageId;
  if(normalize(typed)===normalize(target)){
   state.stats.correct++;state.streak++;
   if(reviewMode)resolveReviewMistake(mistakeId);
   else if(!state.spellingCompleted[stageId]){state.spellingCompleted[stageId]=true;if(!state.spellingAwarded[stageId]){state.spellingAwarded[stageId]=true;state.pearls++;}}
   save();return {status:'correct',attempts,mistakeId};
  }
  markPearlFailure(mistakeId);state.stats.wrong++;state.streak=0;
  if(reviewMode||attempts===0)recordReviewMistake(mistakeId);
  attempts++;save();return {status:'wrong',attempts,mistakeId};
 }
 const api=Object.freeze({submit});root.DaryaSpellingProgress=api;
 if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
