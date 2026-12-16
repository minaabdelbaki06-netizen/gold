var CACHE='mina-gold-v1';
var ASSETS=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];

self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(ASSETS)}).then(function(){return self.skipWaiting()}));
});

self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.map(function(k){if(k!==CACHE)return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});

self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  var u=new URL(e.request.url);
  if(u.origin!==self.location.origin)return;   // API calls go straight to the network

  if(e.request.mode==='navigate'){
    e.respondWith(
      fetch(e.request).then(function(r){
        var copy=r.clone();
        caches.open(CACHE).then(function(c){c.put(e.request,copy)}).catch(function(){});
        return r;
      }).catch(function(){
        return caches.match(e.request).then(function(m){return m||caches.match('./index.html')});
      })
    );
    return;
  }

  e.respondWith(caches.match(e.request).then(function(m){
    if(m)return m;
    return fetch(e.request).then(function(r){
      var copy=r.clone();
      caches.open(CACHE).then(function(c){c.put(e.request,copy)}).catch(function(){});
      return r;
    });
  }));
});
