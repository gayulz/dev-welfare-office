const canonical = 'https://gayulz.github.io/dev-welfare-office/';

export function shareUrl(state = {}) {
	const url = new URL(canonical);
	for (const key of ['tab', 'q', 'date']) if (state[key]) url.searchParams.set(key, state[key]);
	return url.href;
}

export async function share(title, url) {
	if (navigator.share) {
		try { await navigator.share({ title, url }); return; }
		catch (error) { if (error.name === 'AbortError') return; }
	}
	const dialog = document.getElementById('share-dialog');
	document.getElementById('share-address').value = url;
	document.getElementById('share-sms').href = 'sms:?body=' + encodeURIComponent(title + ' ' + url);
	document.getElementById('share-status').textContent = '';
	if (!dialog.open) dialog.showModal();
}

if (typeof document !== 'undefined') {
	const get = id => document.getElementById(id);
	get('share-site').addEventListener('click', () => share('개발자 복지사무소', shareUrl()));
	get('share-copy').addEventListener('click', async () => {
		const address = get('share-address');
		try { await navigator.clipboard.writeText(address.value); get('share-status').textContent = '링크를 복사했습니다.'; }
		catch { get('share-status').textContent = '주소를 직접 선택해 복사해 주세요.'; address.focus(); address.select(); }
	});
	const install = get('install');
	const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
	const inApp = /KAKAOTALK|NAVER|FBAN|FBAV|Instagram|Line\//i.test(navigator.userAgent);
	const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
	let promptEvent;
	if (!standalone() && (inApp || ios)) install.hidden = false;
	window.addEventListener('beforeinstallprompt', event => {
		event.preventDefault(); promptEvent = event;
		if (!standalone()) install.hidden = false;
	});
	window.addEventListener('appinstalled', () => { promptEvent = null; install.hidden = true; });
	install.addEventListener('click', async () => {
		if (inApp || ios) {
			get('install-guide').textContent = inApp ? '이 앱 안에서는 설치할 수 없습니다. 메뉴에서 다른 브라우저로 열기를 고른 뒤, 열린 화면에서 설치해 주세요.' : '브라우저의 공유 단추를 누르고 홈 화면에 추가를 선택해 주세요.';
			get('install-dialog').showModal();
			return;
		}
		if (promptEvent) { const event = promptEvent; promptEvent = null; install.hidden = true; await event.prompt(); }
	});
	const offline = () => { get('offline').hidden = navigator.onLine; };
	window.addEventListener('online', offline); window.addEventListener('offline', offline); offline();
	if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
}
