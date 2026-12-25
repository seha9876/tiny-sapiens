// オフラインでも遊べるようにする Service Worker。
// ビルド後のファイル名はハッシュ付きなので、一覧を持たずに実行時にキャッシュする。
const PREFIX = 'tiny-sapiens-';
const CACHE = `${PREFIX}v1`;
const SCOPE = new URL('./', self.location.href).href;
const SHELL = ['./', './manifest.webmanifest', './favicon.svg', './icon-192.png', './icon-512.png'];
// Vary: Origin などで、先読みした分が使えなくならないようにする
const MATCH = { ignoreVary: true };

/** 1 件ずつ取ってきて入れる。失敗したものは飛ばす */
async function addAll(urls) {
  const cache = await caches.open(CACHE);
  await Promise.all(
    urls.map(async (url) => {
      try {
        if (url.includes('/assets/') && (await cache.match(url, MATCH))) return;
        const res = await fetch(url);
        if (res.status === 200) await cache.put(url, res);
      } catch {
        // 無視する
      }
    }),
  );
}

/** 初回訪問の直後にオフラインになっても動くように、ページと読み込む assets を入れておく */
async function precache() {
  const urls = SHELL.map((path) => new URL(path, SCOPE).href);
  try {
    const html = await (await fetch(SCOPE, { cache: 'no-cache' })).text();
    for (const [, path] of html.matchAll(/(?:src|href)="([^"]*assets\/[^"]+)"/g)) {
      urls.push(new URL(path, SCOPE).href);
    }
  } catch {
    // 無視する
  }
  await addAll(urls);
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      // 同じオリジンの別アプリのキャッシュは消さない
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

// ページが読み込み済みのファイル（src/pwa.ts が送ってくる）
self.addEventListener('message', (event) => {
  const data = event.data;
  if (data?.type !== 'cache-urls' || !Array.isArray(data.urls)) return;
  event.waitUntil(addAll(data.urls.filter((u) => typeof u === 'string' && u.startsWith(SCOPE))));
});

async function fetchAndPut(request) {
  const res = await fetch(request);
  if (res.status === 200) {
    const copy = res.clone();
    try {
      await (await caches.open(CACHE)).put(request, copy);
    } catch {
      // 容量不足などでも、応答はそのまま返す
    }
  }
  return res;
}

async function fromCache(request) {
  return (await caches.open(CACHE)).match(request, MATCH);
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(SCOPE)) return;

  if (request.mode === 'navigate') {
    // ページは新しいものを優先し、つながらなければキャッシュ
    event.respondWith(
      fetchAndPut(request).catch(async () => (await fromCache(request)) ?? (await fromCache(SCOPE)) ?? Response.error()),
    );
  } else if (new URL(request.url).pathname.includes('/assets/')) {
    // ハッシュ付きファイルは中身が変わらないのでキャッシュ優先
    event.respondWith(fromCache(request).then((hit) => hit ?? fetchAndPut(request)));
  } else {
    // そのほかはキャッシュをすぐ返し、裏で更新する
    const fresh = fetchAndPut(request);
    event.waitUntil(fresh.catch(() => {}));
    event.respondWith(fromCache(request).then((hit) => hit ?? fresh));
  }
});
