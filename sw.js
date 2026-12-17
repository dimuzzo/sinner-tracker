const CACHE_NAME = 'sinner-tracker-v12';
const RUNTIME_CACHE = 'sinner-tracker-runtime-v12';
const DATA_URL = './data/data.json';

const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './css/style.css',
    './scripts/script.js',
    './manifest.json',
    './assets/icon-192.png',
    './assets/icon-512.png',
    './assets/social-cover.png',
    DATA_URL
];

self.addEventListener('install', event => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS_TO_CACHE))
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys => Promise.all(
            keys
                .filter(key => key !== CACHE_NAME && key !== RUNTIME_CACHE)
                .map(key => caches.delete(key))
        )).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') return;

    const url = new URL(event.request.url);
    if (!url.protocol.startsWith('http')) return;
    if (url.origin !== self.location.origin) return;

    const isDataRequest = url.pathname.endsWith('/data/data.json') || url.pathname === '/data/data.json';

    if (isDataRequest) {
        event.respondWith(
            fetch(event.request)
                .then(response => {
                    if (response.ok) {
                        const clone = response.clone();
                        caches.open(RUNTIME_CACHE).then(cache => cache.put(DATA_URL, clone));
                    }
                    return response;
                })
                .catch(() => caches.open(RUNTIME_CACHE)
                    .then(cache => cache.match(DATA_URL))
                    .then(hit => hit || caches.match(DATA_URL))
                )
        );
        return;
    }

    event.respondWith(
        caches.match(event.request).then(cached => {
            const networkFetch = fetch(event.request)
                .then(response => {
                    if (response.ok) {
                        const clone = response.clone();
                        caches.open(RUNTIME_CACHE).then(cache => cache.put(event.request, clone));
                    }
                    return response;
                })
                .catch(() => cached || caches.match('./index.html'));
            return cached || networkFetch;
        })
    );
});