const CACHE_NAME='daryaye-parsi-pwa-v49';
const APP_SHELL=[
 './',
 './index.html',
 './css/app.css',
 './js/systems/island-audio.js',
 './js/systems/backup.js',
 './js/systems/storage.js',
 './js/systems/mistake-review.js',
 './js/systems/game-progress.js',
 './js/systems/review-model.js',
 './js/systems/statistics.js',
 './js/systems/island-access.js',
 './js/islands/word-building.js',
 './js/islands/word-building-ui.js',
 './js/islands/word-building-progress.js',
 './js/islands/sentence-building.js',
 './js/islands/sentence-building-session.js',
 './js/islands/sentence-building-ui.js',
 './js/islands/sentence-building-progress.js',
 './js/islands/combination.js',
 './js/islands/combination-progress.js',
 './js/islands/combination-ui.js',
 './js/islands/combination-connect-ui.js',
 './js/islands/knowledge.js',
 './js/islands/knowledge-ui.js',
 './js/islands/knowledge-progress.js',
 './js/islands/knowledge-stage-router.js',
 './js/islands/knowledge-stage-flow.js',
 './js/islands/knowledge-sound-game.js',
 './js/islands/knowledge-alef.js',
 './js/islands/knowledge-random-review.js',
 './js/islands/spelling.js',
 './js/islands/spelling-progress.js',
 './js/islands/spelling-ui.js',
 './js/islands/spelling-audio.js',
 './js/islands/knowledge-question-bank.js',
 './js/islands/knowledge-image-hunt.js',
 './js/islands/knowledge-difference.js',
 './js/islands/knowledge-odd-one-out.js',
 './js/islands/knowledge-balloons.js',
 './js/islands/knowledge-crowns.js',
 './js/islands/knowledge-dice-word.js',
 './js/islands/knowledge-letter-game.js',
 './js/islands/knowledge-alef-match.js',
 './js/islands/knowledge-alef-find.js',
 './js/islands/knowledge-alef-single.js',
 './js/islands/knowledge-imported.js',
 './js/islands/knowledge-external.js',
 './js/islands/knowledge-alef-inserted.js',
 './js/app.js',
 './manifest.json',
 './icons/app-icon.svg',
 './map.png',
 './audio/ab.mp3',
 './games/knowledge/bazi-tasavir-vasl-kon.html',
 './games/knowledge/dars-3-madrese.html',
 './games/knowledge/mahi-giri.html',
 './games/knowledge/majarajuyi-kalameha-jaye-khali.html',
 './games/knowledge/pazl-kalemat-farsi.html',
 './games/knowledge/shkar-kalameha-bosghab.html'
];

self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(CACHE_NAME);
  await cache.addAll(APP_SHELL);
  await self.skipWaiting();
 })());
});

self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith('daryaye-parsi-pwa-')&&key!==CACHE_NAME).map(key=>caches.delete(key)));
  await self.clients.claim();
 })());
});

self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin)return;
 event.respondWith((async()=>{
  try{
   const response=await fetch(request);
   if(response&&response.ok){
    const cache=await caches.open(CACHE_NAME);
    cache.put(request,response.clone()).catch(()=>{});
   }
   return response;
  }catch(error){
   const cached=await caches.match(request,{ignoreSearch:true});
   if(cached)return cached;
   if(request.mode==='navigate'){
    const app=await caches.match('./index.html');
    if(app)return app;
   }
   throw error;
  }
 })());
});
