/* سامانهٔ صوتی مشترک جزیره‌ها؛ مستقل از وضعیت و رابط کاربری بازی. */
(function(global){
 'use strict';

 let audioContext=null;
 let masterGain=null;
 let musicTimer=null;
 let firstAmbientTimeout=null;

 function prepare(){
  const Engine=global.AudioContext||global.webkitAudioContext;
  if(!Engine)return false;
  if(!audioContext){
   audioContext=new Engine();
   masterGain=audioContext.createGain();
   masterGain.gain.value=.14;
   masterGain.connect(audioContext.destination);
  }
  if(audioContext.state==='suspended')audioContext.resume().catch(()=>{});
  return true;
 }

 function tone(frequency,duration=1.1,volume=.2,wave='sine',delay=0,endFrequency=null){
  if(!audioContext||!masterGain)return;
  const now=audioContext.currentTime+delay;
  const oscillator=audioContext.createOscillator();
  const gain=audioContext.createGain();
  oscillator.type=wave;
  oscillator.frequency.setValueAtTime(frequency,now);
  if(endFrequency)oscillator.frequency.exponentialRampToValueAtTime(Math.max(30,endFrequency),now+duration);
  gain.gain.setValueAtTime(.0001,now);
  gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),now+.09);
  gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
  oscillator.connect(gain);
  gain.connect(masterGain);
  oscillator.start(now);
  oscillator.stop(now+duration+.04);
 }

 function noise(duration=.22,volume=.035,filterFrequency=1500,delay=0){
  if(!audioContext||!masterGain)return;
  const now=audioContext.currentTime+delay;
  const size=Math.max(1,Math.floor(audioContext.sampleRate*duration));
  const buffer=audioContext.createBuffer(1,size,audioContext.sampleRate);
  const samples=buffer.getChannelData(0);
  for(let i=0;i<size;i++)samples[i]=Math.random()*2-1;
  const source=audioContext.createBufferSource();
  const filter=audioContext.createBiquadFilter();
  const gain=audioContext.createGain();
  source.buffer=buffer;
  filter.type='lowpass';
  filter.frequency.value=filterFrequency;
  gain.gain.setValueAtTime(.0001,now);
  gain.gain.exponentialRampToValueAtTime(Math.max(.0002,volume),now+.025);
  gain.gain.exponentialRampToValueAtTime(.0001,now+duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);
  source.start(now);
  source.stop(now+duration);
 }

 function playTexture(texture,delay=0,enabled=true){
  if(!enabled||!prepare())return;
  if(texture==='gear'){
   tone(1046,.12,.07,'triangle',delay);
   tone(784,.16,.045,'sine',delay+.09);
   noise(.12,.018,2200,delay+.04);
  }else if(texture==='bird'){
   tone(1480,.19,.055,'sine',delay,1880);
   tone(1760,.16,.045,'sine',delay+.16,1450);
  }else if(texture==='bubble'){
   tone(520,.24,.065,'sine',delay,850);
   tone(720,.28,.05,'sine',delay+.12,390);
   noise(.12,.012,950,delay+.06);
  }else if(texture==='cosmic'){
   tone(1318.5,.65,.045,'sine',delay);
   tone(987.8,.85,.035,'sine',delay+.13);
   noise(.42,.009,850,delay+.04);
  }else if(texture==='page'){
   noise(.32,.045,1150,delay);
   tone(659.25,.12,.035,'sine',delay+.16);
   tone(783.99,.1,.025,'sine',delay+.27);
  }
 }

 function playEffect(type,delay=0,enabled=true){
  if(type!=='bubble'||!enabled||!prepare())return;
  const start=delay+Math.random()*.045;
  tone(430+Math.random()*420,.2+Math.random()*.16,.055+Math.random()*.025,'sine',start,650+Math.random()*550);
 }

 function stopMusic(){
  if(musicTimer){clearInterval(musicTimer);musicTimer=null;}
  if(firstAmbientTimeout){clearTimeout(firstAmbientTimeout);firstAmbientTimeout=null;}
 }

 function start(island){stopMusic();return island;}
 function stop(){stopMusic();}

 global.DaryaIslandAudio=Object.freeze({
  prepare,
  texture:playTexture,
  effect:playEffect,
  stopMusic,
  startAmbient:start,
  start,
  stop
 });
})(window);
