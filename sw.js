const CACHE_NAME='daryaye-parsi-pwa-v24';
const APP_SHELL=[
 './',
 './index.html',
 './assets/fonts/BalooBhaijaan2[wght].ttf',
 './js/storage.js',
 './js/progress-repository.js',
 './js/review-service.js',
 './js/island-controller.js',
 './js/spelling-controller.js',
 './js/knowledge-controller.js',
 './js/word-building-controller.js',
 './js/sentence-building-controller.js',
 './js/combination-controller.js',
 './js/audio-service.js',
    './js/utils.js',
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
 './games/knowledge/shkar-kalameha-bosghab.html',
 './games/knowledge/chahar-shekl-neshane-ye.html'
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
