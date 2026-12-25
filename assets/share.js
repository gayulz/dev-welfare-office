const canonical = 'https://devbenefit.kr/';
// 카카오 앱의 JavaScript 키. 웹에 공개되는 값이라 코드에 두어도 된다.
// 카카오 개발자 콘솔에 등록한 https://devbenefit.kr 에서만 동작하고, 비우면 기기 공유 화면을 쓴다.
const KAKAO_KEY = '51ca645b461a1ae1e6ccbdee84d465ff';

export function shareUrl(state = {}) {
	const url = new URL(canonical);
	for (const key of ['tab', 'view', 'q', 'kind', 'sort', 'date']) if (state[key]) url.searchParams.set(key, state[key]);
	return url.href;
}

// 카카오톡 단추가 쓸 방법. null이면 단추를 숨긴다.
export function kakaoMethod(key, { canShare, touch }) {
	if (key) return 'sdk';
	return canShare && touch ? 'device' : null;
}

export function kakaoMessage(title, url) {
	const link = { webUrl: url, mobileWebUrl: url };
	const description = url === canonical ? '개발자를 위한 지원 혜택, 행사, 학습 자료, 자격증, 뉴스' : '개발자 혜택서랍에서 자세히 보기';
	return {
		objectType: 'feed',
		content: { title, description, imageUrl: canonical + 'assets/share.png', imageWidth: 1200, imageHeight: 630, link },
		buttons: [{ title: '자세히 보기', link }]
	};
}

// 앱 안 브라우저에서는 설치할 수 없고, 저장한 것도 그 앱 안에만 남는다.
export const inApp = userAgent => /KAKAOTALK|NAVER|FBAN|FBAV|Instagram|Line\//i.test(userAgent);

const get = id => document.getElementById(id);
// 지금 공유 창에 담긴 자료
let current;
// 창을 연 단추. 닫으면 초점을 돌려준다.
let opener;
let sdk;

// 공유 창을 처음 열 때 한 번만 부른다. 카카오톡 단추를 누른 뒤에 부르면 팝업이 막힌다.
function loadKakao() {
	if (sdk) return;
	sdk = document.createElement('script');
	sdk.src = 'https://t1.kakaocdn.net/kakao_js_sdk/2.8.5/kakao.min.js';
	sdk.integrity = 'sha384-v6JKY3z4FUkWq21oZDHZe74YvuPk/WUrVLrDHTBojHXClOSa3iXy7sCXPY1jkFbj';
	sdk.crossOrigin = 'anonymous';
	sdk.onload = () => window.Kakao.init(KAKAO_KEY);
	// 내려받기에 실패하면 지워서, 다음에 창을 열 때 다시 부른다.
	sdk.onerror = () => { sdk.remove(); sdk = null; };
	document.head.append(sdk);
}

// 공유 창의 틀은 캘린더와 관심 받기도 함께 쓴다. 열 때마다 mode의 속지만 남기고 처음 모양으로 돌린다.
// prose는 주소 자리에 안내 문장을 적을 때 쓴다.
export function openSheet(mode, { heading = '공유하기', title, text, prose = false, hint = '', trigger }) {
	opener = trigger;
	get('share-dialog-title').textContent = heading;
	get('share-title').textContent = title;
	get('share-address').textContent = text;
	get('share-address').classList.toggle('prose', prose);
	get('share-hint').textContent = hint;
	get('share-hint').hidden = !hint;
	get('share-status').textContent = '';
	for (const id of ['channels', 'calendar-sheet', 'receive']) get(id).hidden = id !== mode;
	const dialog = get('share-dialog');
	if (!dialog.open) dialog.showModal();
	// 낮은 화면에서는 속지만 스크롤한다. 지난번에 내린 자리가 남지 않게 맨 위로 돌린다. 창이 뜬 뒤에야 값이 먹는다.
	dialog.querySelector('.paper').scrollTop = 0;
}

export function share(title, url, trigger, { heading, text } = {}) {
	current = { title, url };
	get('share-sms').href = 'sms:?body=' + encodeURIComponent(title + ' ' + url);
	const method = kakaoMethod(KAKAO_KEY, { canShare: !!navigator.share, touch: matchMedia('(pointer: coarse)').matches });
	get('share-kakao').hidden = !method;
	if (method === 'sdk') loadKakao();
	openSheet('channels', { heading, title, text: text || decodeURI(url), prose: !!text, hint: method === 'device' ? '다음 화면에서 카카오톡을 골라 주세요' : '', trigger });
}

if (typeof document !== 'undefined') {
	get('share-site').addEventListener('click', event => share('개발자 혜택서랍', shareUrl(), event.currentTarget));
	const dialog = get('share-dialog');
	// 창 바깥(가림막)을 누르면 닫는다. 가림막을 눌러도 대상은 dialog라서 좌표로 가른다.
	for (const modal of [dialog, get('news-archive'), get('install-dialog')]) modal.addEventListener('click', event => {
		if (event.target !== modal) return;
		const box = modal.getBoundingClientRect();
		if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) modal.close();
	});
	// Safari는 눌러도 단추에 초점을 주지 않으므로, 연 단추를 기억해 두었다가 돌려준다.
	dialog.addEventListener('close', () => opener?.focus({ preventScroll: true }));
	get('share-kakao').addEventListener('click', async () => {
		const { title, url } = current;
		const status = get('share-status');
		status.textContent = '';
		if (KAKAO_KEY) {
			// SDK를 불러오지 못했거나 sendDefault가 오류를 던지면 아래의 기기 공유로 넘어간다.
			try { window.Kakao.Share.sendDefault(kakaoMessage(title, url)); return; } catch {}
		}
		try { await navigator.share({ title, url }); dialog.close(); }
		catch (error) {
			// 사용자가 공유 화면을 닫은 것(AbortError)은 알리지 않는다.
			if (error.name !== 'AbortError') status.textContent = KAKAO_KEY ? '카카오톡을 열지 못했습니다. 링크 복사를 써 주세요.' : '공유 화면을 열지 못했습니다. 링크 복사를 써 주세요.';
		}
	});
	get('share-copy').addEventListener('click', async () => {
		const address = get('share-address');
		const status = get('share-status');
		try { await navigator.clipboard.writeText(current.url); status.textContent = '링크를 복사했습니다.'; }
		catch {
			// 복사가 막히면 주소 원문을 보여 주고 선택해 둔다.
			address.textContent = current.url;
			getSelection().selectAllChildren(address);
			status.textContent = '주소를 직접 선택해 복사해 주세요.';
		}
	});
	const install = get('install');
	const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
	const embedded = inApp(navigator.userAgent);
	const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
	let promptEvent;
	if (!standalone() && (embedded || ios)) install.hidden = false;
	window.addEventListener('beforeinstallprompt', event => {
		event.preventDefault(); promptEvent = event;
		if (!standalone()) install.hidden = false;
	});
	window.addEventListener('appinstalled', () => { promptEvent = null; install.hidden = true; });
	install.addEventListener('click', async () => {
		if (embedded || ios) {
			get('install-guide').textContent = embedded ? '이 앱 안에서는 설치할 수 없습니다. 메뉴에서 다른 브라우저로 열기를 고른 뒤, 열린 화면에서 설치해 주세요.' : '브라우저의 공유 단추를 누르고 홈 화면에 추가를 선택해 주세요.';
			// 사파리는 눌러도 단추에 초점을 주지 않으므로, 열기 전에 주어 닫을 때 브라우저가 돌려주게 한다.
			install.focus({ preventScroll: true });
			get('install-dialog').showModal();
			return;
		}
		if (promptEvent) { const event = promptEvent; promptEvent = null; install.hidden = true; await event.prompt(); }
	});
	const offline = () => { get('offline').hidden = navigator.onLine; };
	window.addEventListener('online', offline); window.addEventListener('offline', offline); offline();
	if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).catch(() => {});
}
