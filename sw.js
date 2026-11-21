/* ============================================================
   POUPAMAIS - SERVICE WORKER (PWA OFFLINE & CACHE)
   ============================================================ */

const CACHE_NAME = "poupamais-v1";
const ASSETS_TO_CACHE = [
  "./",
  "./index.html",
  "./style.css",
  "./script.js",
  "./manifest.json",
  "./icons/icon.svg",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-192.png",
  "./icons/icon-maskable-512.png",
  "https://cdn.jsdelivr.net/npm/chart.js"
];

// Instalação do Service Worker e pré-armazenamento em cache
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        return cache.addAll(ASSETS_TO_CACHE);
      })
      .catch((err) => {
        console.warn("Algum recurso não pôde ser pré-armazenado:", err);
      })
      .then(() => self.skipWaiting())
  );
});

// Ativação do Service Worker e limpeza de caches antigos
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((name) => {
          if (name !== CACHE_NAME) {
            return caches.delete(name);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Interceptação de requisições de rede (Suporte Offline com Fallback de Cache)
self.addEventListener("fetch", (event) => {
  // Ignora requisições de outros esquemas (chrome-extension, etc) ou que não sejam GET
  if (event.request.method !== "GET" || !event.request.url.startsWith("http")) {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      // Tenta buscar da rede para manter os dados atualizados
      const fetchPromise = fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, clone);
            });
          }
          return networkResponse;
        })
        .catch(() => {
          // Se estiver offline e requisitar navegação HTML, entrega o index em cache
          if (event.request.headers.get("accept")?.includes("text/html")) {
            return caches.match("./index.html");
          }
        });

      // Retorna a resposta do cache imediatamente se existir, ou espera a rede
      return cachedResponse || fetchPromise;
    })
  );
});
