const CACHE_NAME = "murder-darts-v51";

const LEX_VOICE_URLS = new Set(Array.from({ length: 181 }, (_, score) =>
  new URL(`./assets/lex/voice/${score}.mp3?v=51`, self.registration.scope).href
));

const ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=51",
  "./manifest.webmanifest",
  "./assets/icon.svg",
  "./assets/icon-maskable.svg",
  "./assets/splash-dartboard-cape.webp?v=51",
  "./assets/lex/bed-breakfast-26.svg?v=51",
  "./assets/lex/camera-180.svg?v=51",
  "./assets/lex/clickety-click-66.svg?v=51",
  "./assets/lex/darts-great.svg?v=51",
  "./assets/lex/dirty-30.svg?v=51",
  "./assets/lex/hundred-caller.svg?v=51",
  "./assets/lex/irish-33.svg?v=51",
  "./assets/lex/lounge-legend.svg?v=51",
  "./assets/lex/lounge-ecstatic.svg?v=51",
  "./assets/lex/lounge-sad.svg?v=51",
  "./assets/lex/lex-corp-activation.svg?v=51",
  "./assets/lex/naughty-40.svg?v=51",
  "./assets/lex/nifty-50.svg?v=51",
  "./assets/lex/nineteen-19.svg?v=51",
  "./assets/lex/puppet-crisis.svg?v=51",
  "./assets/lex/seven-7.svg?v=51",
  "./assets/lex/ten-from-len-10.svg?v=51",
  "./assets/lex/very-nice-60.svg?v=51",
  "./assets/lex/wicked-bass.svg?v=51",
  "./src/app.js?v=51",
  "./src/lex-mode.js?v=51",
  "./src/rules.js?v=51",
  "./src/x01-rules.js?v=51",
  ...LEX_VOICE_URLS
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(names.filter((name) => name !== CACHE_NAME).map((name) => caches.delete(name)))
      )
      .then(() => self.clients.claim())
      .then(() => self.clients.matchAll({ type: "window", includeUncontrolled: true }))
      .then((clients) => Promise.all(clients.map((client) => client.navigate(client.url).catch(() => null))))
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return;
  }

  if (LEX_VOICE_URLS.has(event.request.url)) {
    event.respondWith(serveLexVoice(event.request));
    return;
  }

  if (isNavigationRequest(event.request)) {
    event.respondWith(
      fetch(event.request, { cache: "no-store" })
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copy));
          return response;
        })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) {
        return cached;
      }

      return fetch(event.request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          return response;
        })
        .catch(() => caches.match("./index.html"));
    })
  );
});

async function serveLexVoice(request) {
  // Use the full clip for range slicing, even on a network cache miss.
  const response = (await caches.match(request.url, { cacheName: CACHE_NAME })) || await fetch(request.url);
  const range = /^bytes=(\d*)-(\d*)$/i.exec(request.headers.get("range") || "");
  if (response.status !== 200 || !range || (!range[1] && !range[2])) {
    return response;
  }

  const clip = await response.blob();
  const [ , first, last ] = range;
  const start = first ? Number(first) : Math.max(0, clip.size - Number(last));
  const end = first && last ? Math.min(Number(last), clip.size - 1) : clip.size - 1;
  if (start >= clip.size || start > end) {
    return new Response(null, {
      status: 416,
      headers: { "Content-Range": `bytes */${clip.size}` }
    });
  }

  return new Response(clip.slice(start, end + 1), {
    status: 206,
    headers: {
      "Accept-Ranges": "bytes",
      "Content-Range": `bytes ${start}-${end}/${clip.size}`,
      "Content-Length": String(end - start + 1),
      "Content-Type": "audio/mpeg"
    }
  });
}

function isNavigationRequest(request) {
  return request.mode === "navigate" || (request.headers.get("accept") || "").includes("text/html");
}

