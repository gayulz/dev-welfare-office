const prefix = 'dev-welfare-office-';
const cacheName = prefix + 'site-version';
const scope = new URL(self.registration.scope);
// 처음 방문해 바로 설치해도 오프라인에서 열리도록 화면에 필요한 파일을 미리 받는다.
const shell = [
	'./', 'privacy.html', 'data/news.json', 'assets/favicon.svg', 'assets/icon-192.png',
	...[
		'assets/style.css', 'assets/features.css', 'assets/support.css',
		'assets/app.js', 'assets/dom.js', 'assets/record.js', 'assets/news.js',
		'assets/catalog.js', 'assets/share.js', 'assets/support.js', 'assets/support-data.js', 'assets/calendar.js', 'assets/links.js', 'assets/dialogs.js', 'assets/ads.js',
		'data/resources.js', 'data/support.js'
	].map(path => path + '?v=site-version')
];

self.addEventListener('install', event => { event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(shell.map(path => new Request(new URL(path, scope), { cache: 'no-store' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', event => {
	event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
	const request = event.request;
	const url = new URL(request.url);
	if (request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname)) return;
	const home = url.pathname === scope.pathname || url.pathname === new URL('index.html', scope).pathname;
	const key = request.mode === 'navigate' && home ? scope.href : request;
	event.respondWith((async () => {
		try {
			const response = await fetch(request, { cache: 'no-store' });
			if (response.ok) {
				const copy = response.clone();
				await caches.open(cacheName).then(cache => cache.put(key, copy)).catch(() => {});
			}
			return response;
		} catch (error) {
			const cached = await caches.open(cacheName).then(cache => cache.match(key));
			if (cached) return cached;
			throw error;
		}
	})());
});
