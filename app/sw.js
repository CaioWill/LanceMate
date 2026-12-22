/* SPDX-License-Identifier: AGPL-3.0-only */
const VERSION="lance-certo-1.5-beta72-entrega09";
const FILES=[
  "./raw/tutor-i00.js","./core/tutor-i00.js","./core/tutor-i03.js","./core/identity-context.js","./core/study-scope.js","./core/content-report.js",
  "./core/recognition-catalog.js","./raw/achievement-art/blitz.svg","./raw/achievement-art/bullet.svg","./raw/achievement-art/calculo.svg","./raw/achievement-art/cavalos.svg","./raw/achievement-art/classica.svg","./raw/achievement-art/competitivo.svg","./raw/achievement-art/comunidade.svg","./raw/achievement-art/defesa.svg","./raw/achievement-art/estrategia.svg","./raw/achievement-art/evolucao.svg","./raw/achievement-art/finais.svg","./raw/achievement-art/francesa.svg","./raw/achievement-art/fundamentos.svg","./raw/achievement-art/impossivel.svg","./raw/achievement-art/italiana.svg","./raw/achievement-art/legado.svg","./raw/achievement-art/mate.svg","./raw/achievement-art/najdorf.svg","./raw/achievement-art/online.svg","./raw/achievement-art/pioneiro.svg","./raw/achievement-art/qualidade.svg","./raw/achievement-art/rapida.svg","./raw/achievement-art/siciliana.svg","./raw/achievement-art/torneio.svg","./raw/achievement-art/veterano.svg","./raw/recognition-rewards/avatars/cavalo.svg","./raw/recognition-rewards/avatars/dama.svg","./raw/recognition-rewards/avatars/torre.svg","./raw/recognition-rewards/frames/aurora.svg","./raw/recognition-rewards/frames/bronze.svg","./raw/recognition-rewards/frames/folha.svg",
  "./core/seasonal.js","./raw/seasonal-brand/chess-dark.svg","./raw/seasonal-brand/chess-light.svg","./raw/seasonal-brand/christmas-dark.svg","./raw/seasonal-brand/christmas-light.svg","./raw/seasonal-brand/halloween-dark.svg","./raw/seasonal-brand/halloween-light.svg","./raw/seasonal-brand/junina-dark.svg","./raw/seasonal-brand/junina-light.svg","./raw/seasonal-brand/newyear-dark.svg","./raw/seasonal-brand/newyear-light.svg",
  "./core/achievements.js","./core/recognition.js","./core/mobile-admin.js","./core/capacity-admin.js",
  "./raw/achievement-art/primeiro.svg","./raw/achievement-art/maia.svg","./raw/achievement-art/aplicacao.svg",
  "./raw/achievement-art/garfo.svg","./raw/achievement-art/revisao.svg","./raw/achievement-art/biblioteca.svg",
  "./core/player-profile.js",
  "./core/account-session.js","./core/notifications.js","./core/layout.js","./core/welcome.js","./core/learning-home.js","./core/play-home.js","./core/focus-view.js",
  "./core/auth-forms.js","./core/password-recovery.js",
  "./core/google-account.js","./raw/google-callback.html","./raw/google-callback.js",
  "./core/notebook.js",
  "./core/quick-play.js",
  "./core/chess-clock.js","./core/chess-clock-ui.js","./core/contributions.js",
  "./raw/curriculum.js","./core/curriculum.js",
  "./raw/diagnostic.js","./core/diagnostic.js","./core/diagnostic-adaptive.js","./core/context-navigation.js",
  "./core/history-store.js","./core/history.js","./core/room-realtime.js","./raw/library-translations.js","./raw/endgame-translations.js","./raw/opening-translations.js",
  "./raw/nunito-latin.woff2","./raw/dejavu-chess.woff2","./raw/lancemate-monogram.svg","./raw/google-signin-mark.png",
  ...[..."wb"].flatMap(color=>[..."kqrbnp"].map(piece=>"./raw/atelier-"+color+piece+".svg")),
  ...[..."wb"].flatMap(color=>[..."kqrbnp"].map(piece=>"./raw/geometrico-"+color+piece+".svg")),
  "./index.html","./core/navigation.css","./core/prototype-tokens.css","./core/navigation.css?v=cgbrand01","./core/prototype-tokens.css?v=i064r1","./core/i18n.js","./core/engines.js","./core/tutor.js","./core/maia-encoding.js","./core/maia-worker.js",
  "./core/data.js","./core/repertoire.js","./core/study.js","./core/board-editor.js","./core/broadcast.js","./core/progress.js","./core/collections.js","./raw/collections.js","./core/position-studies.js","./raw/position-studies.js","./core/tournaments.js","./core/arena.js","./core/social.js","./core/sync.js","./core/android-online.js","./core/shared-study.js","./core/rooms.js","./core/premove.js","./core/lan.js","./raw/openings.json","./raw/puzzles.js",
  "./runtime/maia3-5m.onnx","./runtime/ort.wasm.min.js","./runtime/ort-wasm-simd-threaded.mjs",
  "./runtime/ort-wasm-simd-threaded.wasm","./runtime/stockfish-19-lite-single.js",
  "./runtime/stockfish-19-lite-single.wasm"
];
const scope = self.registration.scope;
const permitted = new Set(FILES.map(file=>new URL(file,scope).href));
self.addEventListener("install",event=>event.waitUntil((async()=>{
  const cache=await caches.open(VERSION);
  await cache.addAll(FILES);
  await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
  for (const key of await caches.keys()) if (key.startsWith("lance-certo-")&&key!==VERSION) await caches.delete(key);
  await self.clients.claim();
})()));
// A cache name alone is not proof of activation: install creates it before
// the new worker controls the page. Read-only version handshake for verification.
self.addEventListener("message",event=>{
  if(event.data==="lancemate-cache-version"&&event.ports[0])event.ports[0].postMessage(VERSION);
});
// A system notice brings an open window forward and tells it where to go.
self.addEventListener("notificationclick",event=>{
  event.notification.close();
  event.waitUntil((async()=>{
    const [client]=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    if(!client)return self.clients.openWindow("./#notice="+encodeURIComponent(event.notification.data?.open||""));
    await client.focus();
    client.postMessage({type:"lancemate-open-notice",open:event.notification.data?.open});
  })());
});
self.addEventListener("fetch",event=>{
  const request=event.request;
  if (request.method!=="GET") return;
  let resource=request.url;
  if (request.mode==="navigate"&&resource===scope) resource=new URL("./index.html",scope).href;
  if (!permitted.has(resource)) return;
  event.respondWith(caches.open(VERSION).then(async cache=>(await cache.match(resource))||fetch(request)));
});
