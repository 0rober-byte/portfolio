const cachePrefix = 'robgd-portfolio-push-';
const version = cachePrefix + 'v1';
const resources = [
  './','./index.html','./style.css','./reference.css','./views.js','./app.js','./manifest.webmanifest',
  ...['push-app.svg','app-192.png','app-512.png','montserrat.woff2'].map(file=>'./assets/'+file),
  ...["account-exit.webp","account-inbox.webp","account-medical.webp","account-plan.webp","account-profile.webp","account-promos.webp","account.png","agenda.png","apple.webp","back.png","base-access.webp","base-account.webp","base-agenda.webp","base-fit.webp","base-home.webp","base-wod.webp","bell-icon.webp","book-cta.webp","calendar.png","class-row.webp","coach.webp","date-row.webp","eye.png","fit-hero.webp","fit-metrics.webp","fit.png","grain.webp","history.webp","home-hero.webp","home.png","info.png","lock.png","login-cover.webp","login-cta.webp","login-fields-lock.webp","login-fields-mail.webp","login-photo.webp","mail.png","measurements.webp","mobility-photo.webp","moon.png","movements.webp","news-photo.webp","plan.webp","profile.webp","push.webp","quick-agenda.webp","quick-fit.webp","quick-wod.webp","reserve-pill.webp","reserved-pill.webp","right-disc.webp","slot-default.webp","slot-selected.webp","squat.webp","sunset.png","swing.webp","wod-cta.webp","wod-hero.webp","wod-outline.webp","wod.png","workouts.webp"].map(file=>'./assets/reference/'+file)
];
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    await cache.addAll(resources.map(url => new Request(url, {cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for(const key of await caches.keys())if(key.startsWith(cachePrefix)&&key!==version)await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||!event.request.url.startsWith(self.registration.scope))return;
  event.respondWith((async()=>{
    const cache=await caches.open(version);
    if(event.request.mode==='navigate')return await cache.match('./index.html')||fetch(event.request);
    return await cache.match(event.request)||fetch(event.request);
  })());
});
