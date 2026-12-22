import { DATA } from '../data/resources.js?v=site-version';
import { prepare, select, parseState, stateUrl, validNews, safeUrl, selectNews, openNewsDate, readSaved, toggleSaved } from './catalog.js?v=site-version';
import { share, shareUrl } from './share.js?v=site-version';

const rows = prepare(DATA);
const get = id => document.getElementById(id);
const search = get('search');
const free = get('free');
const saved = get('saved');
let savedUrls;
try { savedUrls = readSaved(localStorage); } catch { savedUrls = []; }
const buttons = document.querySelectorAll('[data-group]');
const media = matchMedia('(max-width: 799px)');
let state = parseState(location.search);
let news = null;
let newsFailed = false;
let newsLoaded = false;

function save(push = false) {
	history[push ? 'pushState' : 'replaceState'](null, '', stateUrl(state));
}
function link(url, label) {
	const href = safeUrl(url);
	if (!href) return document.createTextNode('공식 링크 확인 필요');
	const a = document.createElement('a');
	a.href = href;
	a.target = '_blank';
	a.rel = 'noopener noreferrer';
	a.textContent = label;
	return a;
}
function record(item, index) {
	const el = get('record').content.firstElementChild.cloneNode(true);
	el.dataset.kind = item.group;
	el.dataset.url = item.url;
	const star = el.querySelector('.star');
	const updateStar = () => star.setAttribute('aria-pressed', String(savedUrls.includes(item.url)));
	star.setAttribute('aria-label', item.title + ' 관심 저장');
	updateStar();
	star.addEventListener('click', () => {
		try { savedUrls = toggleSaved(localStorage, item.url); }
		catch { get('saved-status').textContent = '관심 목록을 저장하지 못했습니다. 브라우저 저장 설정을 확인해 주세요.'; return; }
		get('saved-status').textContent = '';
		if (state.saved && !savedUrls.includes(item.url)) {
			const next = el.nextElementSibling?.querySelector('.star') || el.previousElementSibling?.querySelector('.star') || saved;
			el.remove();
			updateCounts();
			next.focus();
		} else { updateStar(); updateCounts(); }
	});
	el.classList.toggle('is-free', item.free);
	for (const part of el.querySelectorAll('[data-key]')) {
		const value = part.dataset.key === 'condition' && media.matches ? item.conditionMobile : item[part.dataset.key] || '';
		part.textContent = value;
		part.hidden = !value;
	}
	const source = el.querySelector('.source');
	const href = safeUrl(item.url);
	if (href) {
		source.href = href;
		source.setAttribute('aria-label', item.title + ' 공식 링크 (새 창)');
	} else source.replaceWith(document.createTextNode('공식 링크 확인 필요'));
	el.querySelector('.terms').hidden = media.matches && !item.conditionMobile;
	const cost = el.querySelector('.cost');
	cost.replaceChildren(...(item.cost || '').split(/,\s+/).map(text => {
		const span = document.createElement('span');
		span.textContent = text;
		return span;
	}).flatMap((span, index) => index ? [' ', span] : [span]));
	const detail = el.querySelector('.record-details');
	const shareButton = el.querySelector('.share-record');
	shareButton.setAttribute('aria-label', item.title + ' 공유');
	shareButton.addEventListener('click', () => share(item.title, shareUrl({ tab: item.group, q: item.title })));
	const toggle = el.querySelector('.toggle');
	detail.id = 'detail-' + index;
	detail.hidden = media.matches;
	toggle.setAttribute('aria-controls', detail.id);
	const updateToggle = () => {
		toggle.textContent = detail.hidden ? '상세 보기' : '상세 접기';
		toggle.setAttribute('aria-label', item.title + ' ' + toggle.textContent);
	};
	updateToggle();
	toggle.addEventListener('click', () => {
		detail.hidden = !detail.hidden;
		toggle.setAttribute('aria-expanded', String(!detail.hidden));
		updateToggle();
	});
	if (!media.matches) el.querySelector('.overview').append(el.querySelector('.schedule'), el.querySelector('.exam'), el.querySelector('[data-key="summary"]'));
	return el;
}
function renderNews() {
	const list = get('news-list');
	list.replaceChildren();
	if (newsFailed) {
		list.textContent = '뉴스를 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.';
		get('count').textContent = '확인 불가';
		return;
	}
	if (!newsLoaded) { list.textContent = '뉴스를 불러오는 중입니다.'; get('count').textContent = ''; return; }
	const posts = selectNews(news, state.q);
	get('count').textContent = posts.length + '건';
	if (!news.length) { list.textContent = '아직 올라온 글이 없습니다'; return; }
	if (!posts.length) { get('empty').hidden = false; return; }
	const opened = openNewsDate(posts, state.date);
	for (const post of posts) {
		const details = document.createElement('details');
		details.className = 'news-post';
		details.name = 'news-post';
		details.open = post.date === opened;
		const summary = document.createElement('summary');
		summary.textContent = `${post.date.replaceAll('-', '.')} ${post.title}`;
		details.append(summary);
		const content = document.createElement('div'); content.className = 'news-body';
		const intro = document.createElement('p'); intro.textContent = post.intro; content.append(intro);
		const shareButton = document.createElement('button');
		shareButton.type = 'button'; shareButton.className = 'button';
		const shareLabel = document.createElement('span'); shareLabel.textContent = '공유'; shareButton.append(shareLabel);
		shareButton.setAttribute('aria-label', post.title + ' 공유');
		shareButton.addEventListener('click', () => share(post.title, shareUrl({ tab: 'news', date: post.date })));
		for (const item of post.items) {
			const section = document.createElement('section');
			const title = document.createElement('h3'); title.textContent = item.title;
			const body = document.createElement('p'); body.textContent = item.body;
			section.append(title, body);
			const sources = document.createElement('div'); sources.className = 'sources';
			for (const source of item.sources) {
				const original = link(source.url, source.name + ' 원문');
				original.className = 'text-link';
				sources.append(original);
			}
			section.append(sources);
			content.append(section);
		}
		const actions = document.createElement('div'); actions.className = 'actions'; actions.append(shareButton);
		content.append(actions);
		details.append(content);
		summary.addEventListener('click', () => {
			if (!details.open && state.date !== post.date) { state.date = post.date; save(); }
		});
		// 다른 글이 접히며 밀리거나 공유 주소로 열었을 때, 고른 글이 화면에 보이게 한다.
		details.addEventListener('toggle', () => {
			const top = details.getBoundingClientRect().top;
			if (details.open && details.isConnected && state.date === post.date && document.activeElement !== search && (top < 0 || top > innerHeight / 2)) details.scrollIntoView();
		});
		list.append(details);
	}
}
function updateCounts() {
	const base = { ...state, tab: 'all', savedUrls };
	const all = select(rows, base);
	for (const button of buttons) {
		const number = button.querySelector('.number');
		if (number) number.textContent = button.dataset.group === 'all' ? all.length : all.filter(row => row.group === button.dataset.group).length;
	}
	if (state.tab !== 'news') {
		const found = select(rows, { ...state, savedUrls });
		get('count').textContent = found.length + '건';
		get('empty').hidden = !!found.length;
	}
	get('empty-message').textContent = state.tab !== 'news' && state.saved && !savedUrls.length ? '별을 누르면 관심 자료가 여기에 모입니다.' : '검색어나 선택한 조건에 맞는 결과가 없습니다.';
}
function render() {
	get('saved-status').textContent = '';
	search.value = state.q;
	free.checked = state.free;
	saved.checked = state.saved;
	const isNews = state.tab === 'news';
	get('free-label').hidden = isNews;
	get('saved-label').hidden = isNews;
	search.placeholder = isNews ? '뉴스 제목과 내용 검색' : '자료명, 기관, 키워드 검색';
	get('catalog').hidden = isNews;
	get('news').hidden = !isNews;
	get('empty').hidden = true;
	for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.group === state.tab));
	updateCounts();
	if (isNews) { renderNews(); return; }
	const found = select(rows, { ...state, savedUrls });
	get('list').replaceChildren(...found.map(record));
}
for (const button of buttons) button.addEventListener('click', () => {
	if (state.tab === button.dataset.group) return;
	state.tab = button.dataset.group;
	delete state.date;
	save(true); render();
});
search.addEventListener('input', () => { state.q = search.value; save(); render(); });
saved.addEventListener('change', () => { state.saved = saved.checked; save(); render(); });
window.addEventListener('storage', event => {
	if (event.key !== 'dev-welfare-office-saved' && event.key !== null) return;
	try { savedUrls = readSaved(localStorage); } catch { savedUrls = []; }
	if (state.saved) { render(); return; }
	// 목록이 그대로면 별과 숫자만 바꿔, 펼쳐 둔 상세와 초점을 지킨다.
	for (const row of get('list').children) row.querySelector('.star').setAttribute('aria-pressed', String(savedUrls.includes(row.dataset.url)));
	updateCounts();
});
free.addEventListener('change', () => { state.free = free.checked; save(); render(); });
get('reset').addEventListener('click', () => { state = { tab: 'all', q: '', free: false, saved: false }; save(true); render(); search.focus(); });
window.addEventListener('popstate', () => { state = parseState(location.search); render(); });
media.addEventListener('change', () => render());
render();
get('loading').hidden = true;
fetch('data/news.json', { cache: 'no-store' }).then(response => { if (!response.ok) throw new Error(); return response.json(); }).then(data => {
	if (!validNews(data)) throw new Error();
	news = data;
}).catch(() => { newsFailed = true; }).finally(() => { newsLoaded = true; if (state.tab === 'news') render(); });
