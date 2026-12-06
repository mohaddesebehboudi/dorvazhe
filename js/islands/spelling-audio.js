(function(root){'use strict';
 function create({audio,getStageId,onBeforePlay=()=>{},onError=()=>{},speechSynthesisRef}){
  if(!audio)throw new TypeError('audio instance is required');audio.preload='auto';
  function stop(){audio.pause();audio.currentTime=0;}
  function play(){if(getStageId()!==0)return false;stop();onBeforePlay();const result=audio.play();if(result&&typeof result.catch==='function')result.catch(onError);return true;}
  function cancelSpeech(){const speech=speechSynthesisRef||(root.speechSynthesis);if(speech&&typeof speech.cancel==='function')speech.cancel();}
  return Object.freeze({play,stop,cancelSpeech});
 }
 const api=Object.freeze({create});root.DaryaSpellingAudio=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
