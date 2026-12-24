// Service Worker chuẩn PWA chống mạng yếu / ngoại tuyến cho Mô Hình Giải Phẫu Học 3D
const CACHE_SHELL = 'mohinhgiaiphauhoc-shell-v2';
const CACHE_MODELS = 'mohinhgiaiphauhoc-models-v1';
const CACHE_FONTS = 'mohinhgiaiphauhoc-fonts-v1';
const VALID_CACHES = new Set([CACHE_SHELL, CACHE_MODELS, CACHE_FONTS]);

const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './brand.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_SHELL)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => !VALID_CACHES.has(k)).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

// Lấy từ mạng có giới hạn thời gian (chống mạng yếu/treo), quá hạn tự động dùng bản lưu gần nhất
function fetchWithTimeout(request, timeoutMs = 2500) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), timeoutMs);
    fetch(request)
      .then((res) => {
        clearTimeout(timer);
        resolve(res);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // 1. Bộ nhớ đệm phông chữ (Stale-While-Revalidate) để ngoại tuyến vẫn giữ đúng phông chữ KOH
  if (url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com') {
    event.respondWith(
      caches.open(CACHE_FONTS).then((cache) =>
        cache.match(req).then((cached) => {
          const networkFetch = fetch(req)
            .then((res) => {
              if (res.ok) cache.put(req, res.clone());
              return res;
            })
            .catch(() => cached);
          return cached || networkFetch;
        })
      )
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  // 2. Dữ liệu mô hình 3D (.bin.gz, danh-muc-giai-phau.json): Cache-First bền vững trong kho riêng
  if (url.pathname.includes('/models/')) {
    event.respondWith(
      caches.open(CACHE_MODELS).then((cache) =>
        cache.match(req).then((cached) => {
          if (cached) return cached;
          return fetch(req).then((res) => {
            if (res.ok) cache.put(req, res.clone());
            return res;
          });
        })
      )
    );
    return;
  }

  // 3. Tài nguyên tĩnh đã băm tên (JS/CSS/icon): Cache-First tức thì
  if (
    url.pathname.includes('/tai-nguyen/') ||
    url.pathname.includes('/icons/') ||
    url.pathname.endsWith('/brand.svg') ||
    url.pathname.endsWith('/manifest.webmanifest')
  ) {
    event.respondWith(
      caches.open(CACHE_SHELL).then((cache) =>
        cache.match(req).then((cached) => {
          if (cached) return cached;
          return fetch(req).then((res) => {
            if (res.ok) cache.put(req, res.clone());
            return res;
          });
        })
      )
    );
    return;
  }

  // 4. Trang HTML chính: ưu tiên mạng tối đa 2,5 giây; mạng yếu/rớt mạng tự lấy ngay bản lưu gần nhất
  event.respondWith(
    caches.open(CACHE_SHELL).then((cache) =>
      fetchWithTimeout(req, 2500)
        .then((res) => {
          if (res.ok) cache.put(req, res.clone());
          return res;
        })
        .catch(() => cache.match(req).then((cached) => cached || cache.match('./index.html')))
    )
  );
});
