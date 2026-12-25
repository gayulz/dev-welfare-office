import { DATA } from '../data/resources.js?v=site-version';
import { prepare, todayKorea, select, countRows, parseState, stateUrl, readSaved, toggleSaved, mergeSaved, freshUrls, subLabels } from './catalog.js?v=site-version';
import { share, openSheet, inApp } from './share.js?v=site-version';
import { calendarDates, googleCalendarUrl, calendarFile } from './calendar.js?v=site-version';
import { savedLink, readSavedLink } from './links.js?v=site-version';
import { setupCalendar, setupTransfer } from './dialogs.js?v=site-version';
import { element, get } from './dom.js?v=site-version';
import { setupRecord } from './record.js?v=site-version';
import { setupNews } from './news.js?v=site-version';
import { setupAds } from './ads.js?v=site-version';

const today = todayKorea();
const rows = prepare(DATA, today);
const search = get('search');
const free = get('free');
const saved = get('saved');
const due = get('due');
const language = get('language');
const level = get('level');
const supportKind = get('support-kind');
const supportSort = get('support-sort');
let savedUrls;
try {
	savedUrls = readSaved(localStorage);
} catch {
	savedUrls = [];
}
const isSaved = url => savedUrls.includes(url);
// 지금 목록에 있는 관심만 센다. 지난 행사처럼 숨은 것은 옮기지 않는다.
const known = new Set(rows.map(row => row.url));
const favorites = () => savedUrls.filter(url => known.has(url));
let freshList = [];
try {
	freshList = freshUrls(localStorage, rows, today);
} catch {}
const fresh = new Set(freshList);
// 다시 그려도 펼쳐 둔 상세는 그대로 둔다.
const expanded = new Set();
// 관심만 보기에서 뺀 주소. 다시 그리기 전까지 모아 한 번에 되돌린다.
let removed = [];
const saveFailed = '관심 목록을 저장하지 못했습니다. 브라우저 저장 설정을 확인해 주세요.';
// 목록에는 광고도 섞여 있어 자료 줄만 고른다.
const cards = () => get('list').querySelectorAll(':scope > article');
const cardOf = url => [...cards()].find(card => card.dataset.url === url);
const buttons = document.querySelectorAll('[data-group]');
// 카드를 쓰는 조건이다. style.css, features.css와 글자까지 같아야 한다.
const media = matchMedia('(max-width: 959px), (max-width: 59.99em)');
const ads = setupAds(get('list'), media);
// 지금 목록을 그린 폭과, 화면 위쪽에서 읽던 자료의 주소.
let narrow, reading;
let state = parseState(location.search);
const view = () => ({ ...state, savedUrls, freshUrls: freshList });

function save(push = false) {
	// 사파리는 10초에 100번 넘게 주소를 바꾸면 예외를 던진다. 주소를 못 바꿔도 화면은 그려야 해서 넘긴다.
	try {
		history[push ? 'pushState' : 'replaceState'](null, '', stateUrl(state));
	} catch {}
}

function onToggleSaved(url, card, updateStar) {
	try {
		savedUrls = toggleSaved(localStorage, url);
	} catch {
		get('saved-status').textContent = saveFailed;
		return;
	}
	if (state.saved && !isSaved(url)) {
		const left = [...cards()];
		const at = left.indexOf(card);
		left.splice(at, 1);
		const next = (left[at] || left[at - 1])?.querySelector('.star');
		// 줄을 빼면서 광고 자리도 남은 자료 수에 맞춘다.
		ads.fill(left);
		updateCounts();
		const undo = showUndo(url);
		(next || undo).focus();
	} else {
		get('saved-status').textContent = '';
		updateStar();
		updateCounts();
	}
}

// 뺀 주소를 모으고, 건수와 되돌리기 단추를 알림 자리에 적은 뒤 그 단추를 돌려준다.
function showUndo(url) {
	removed.push(url);
	const undo = element('button', 'button');
	undo.type = 'button';
	undo.append(element('span', '', '되돌리기'));
	undo.addEventListener('click', () => {
		const last = removed.at(-1);
		try {
			savedUrls = mergeSaved(localStorage, removed);
		} catch {
			get('saved-status').textContent = saveFailed;
			return;
		}
		render();
		cardOf(last)?.querySelector('.star').focus();
	});
	get('saved-status').replaceChildren(`관심에서 ${removed.length}건을 뺐습니다. `, undo);
	return undo;
}

const { renderNews, loadNews, newsViews } = setupNews({ getState: () => state, save, render, updateCounts });

// 작은 분류 단추와 뉴스의 화면 단추가 같은 모양을 쓴다. key는 단추가 바꾸는 상태 이름이다.
function updateSubs(key, items) {
	const box = get('subs');
	box.hidden = !items.length;
	if (!items.length) return;
	// 누른 단추의 초점이 사라지지 않게, 단추는 탭이 바뀔 때만 새로 만든다.
	if (box.dataset.tab !== state.tab) {
		box.dataset.tab = state.tab;
		box.replaceChildren(...items.map(({ value, label }) => {
			const button = element('button');
			button.type = 'button';
			button.dataset.value = value;
			button.append(element('span', '', label), ' ', element('span', 'number'));
			button.addEventListener('click', () => {
				if ((state[key] || '') === value) return;
				if (value) state[key] = value;
				else delete state[key];
				save(true);
				render();
			});
			return button;
		}));
	}
	[...box.children].forEach((button, index) => {
		button.setAttribute('aria-pressed', String(button.dataset.value === (state[key] || '')));
		button.lastElementChild.textContent = items[index].count;
	});
}
function updateCounts() {
	const isNews = state.tab === 'news';
	const { tabs, subs, total } = countRows(rows, view());
	for (const button of buttons) {
		const number = button.querySelector('.number');
		if (number) number.textContent = tabs[button.dataset.group];
	}
	if (isNews) updateSubs('view', newsViews());
	else updateSubs('sub', subs.length ? [{ value: '', label: '전체', count: total }, ...subs.map(({ name, count }) => ({ value: name, label: subLabels[name] || name, count }))] : []);
	if (!isNews) {
		const found = select(rows, view());
		get('count').textContent = found.length + '건';
		get('empty').hidden = !!found.length;
		const before = found.filter(row => row.phase === '접수 전').length;
		get('due-summary').textContent = before ? `${found.length}건 중 ${before}건은 아직 접수 전입니다` : '';
	}
	get('due-info').hidden = isNews || !state.due;
	// 새 자료 줄은 지금 조건에서 남는 새 자료를 센다. 그것만 보는 중이면 0건이어도 해제할 수 있게 둔다.
	const freshCount = isNews ? 0 : select(rows, { ...view(), fresh: true }).length;
	get('fresh').hidden = isNews || (!freshCount && !state.fresh);
	get('fresh').setAttribute('aria-pressed', String(!!state.fresh));
	get('fresh-count').textContent = `새 자료 ${freshCount}건`;
	get('move').hidden = isNews || !state.saved || !favorites().length;
	get('import-saved').hidden = isNews || !state.saved || savedUrls.length > 0;
	// 관심만 보기에서 지금 목록에 남은 것이 없으면, 담은 적이 없는지 목록에서 빠졌는지 나눠 알린다.
	get('empty-message').textContent = isNews || !state.saved || favorites().length ? '검색어나 선택한 조건에 맞는 결과가 없습니다.'
		: savedUrls.length ? `담아 둔 자료 ${savedUrls.length}건이 지금 목록에 없습니다. 끝났거나 주소가 바뀐 자료는 목록에서 빠집니다.` : '별을 누르면 관심 자료가 여기에 모입니다.';
}
// 좁은 화면에서는 검색칸이 건수와 한 줄을 나눠 써서 안내 글을 줄인다.
const compact = matchMedia('(max-width: 26rem)');
const fitPlaceholder = () => {
	const [long, short] = state.tab !== 'news' ? ['자료명, 기관, 키워드 검색', '자료명, 기관 검색']
		: state.view === 'support' ? ['제품 이름과 버전 검색', '제품, 버전 검색'] : ['뉴스 제목과 내용 검색', '뉴스 검색'];
	search.placeholder = compact.matches ? short : long;
};
compact.addEventListener('change', fitPlaceholder);
function render() {
	get('saved-status').textContent = '';
	removed = [];
	narrow = media.matches;
	// 분류는 일정 화면에만 있는 조건이라, 소식 화면에 남아 안 보이게 건수를 가리지 않도록 푼다.
	if (state.view !== 'support') delete state.kind;
	search.value = state.q;
	free.checked = state.free;
	saved.checked = state.saved;
	due.checked = !!state.due;
	for (const [box, value] of [[language, state.lang], [level, state.level], [supportKind, state.kind], [supportSort, state.sort]]) {
		box.value = value || '';
		box.classList.toggle('active', !!value);
	}
	const isNews = state.tab === 'news';
	get('checks').hidden = isNews;
	get('study-selects').hidden = state.tab !== 'learning';
	get('support-selects').hidden = !isNews || state.view !== 'support';
	get('news-actions').hidden = true;
	get('count-label').textContent = '검색 결과';
	fitPlaceholder();
	get('catalog').hidden = isNews;
	get('news').hidden = !isNews;
	get('empty').hidden = true;
	for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.group === state.tab));
	updateCounts();
	if (isNews) {
		ads.fill([]);
		renderNews();
		return;
	}
	ads.fill(select(rows, view()).map(record));
}
for (const button of buttons) button.addEventListener('click', () => {
	if (state.tab === button.dataset.group) return;
	state.tab = button.dataset.group;
	for (const key of ['date', 'sub', 'lang', 'level', 'view', 'kind', 'sort']) delete state[key];
	save(true);
	render();
});
search.addEventListener('input', () => {
	state.q = search.value;
	save();
	render();
});
saved.addEventListener('change', () => {
	state.saved = saved.checked;
	save();
	render();
});
window.addEventListener('storage', event => {
	if (event.key !== 'dev-welfare-office-saved' && event.key !== null) return;
	try {
		savedUrls = readSaved(localStorage);
	} catch {
		savedUrls = [];
	}
	if (state.saved) {
		render();
		return;
	}
	// 목록이 그대로면 별과 숫자만 바꿔, 펼쳐 둔 상세와 초점을 지킨다.
	for (const row of cards()) {
		row.querySelector('.star').setAttribute('aria-pressed', String(isSaved(row.dataset.url)));
	}
	updateCounts();
});
free.addEventListener('change', () => {
	state.free = free.checked;
	save();
	render();
});
due.addEventListener('change', () => {
	state.due = due.checked;
	save();
	render();
});
for (const [key, box] of [['lang', language], ['level', level], ['kind', supportKind], ['sort', supportSort]]) box.addEventListener('change', () => {
	if (box.value) state[key] = box.value;
	else delete state[key];
	save();
	render();
});
// 새 자료만 보기는 방문마다 다른 것이라 주소에 남기지 않는다.
get('fresh').addEventListener('click', () => {
	state.fresh = !state.fresh;
	render();
});
const openCalendar = setupCalendar({ openSheet, element, calendarDates, googleCalendarUrl, calendarFile, today });
const record = setupRecord({ today, media, fresh, expanded, openCalendar, isSaved, onToggleSaved });
const transfer = setupTransfer({
	share, openSheet, savedLink, readSavedLink, mergeSaved, inApp, rows, favorites,
	onMerged(next, total) {
		savedUrls = next;
		state = { tab: 'all', q: '', free: false, saved: true };
		save();
		render();
		// 받기 창이 닫힌 뒤에 dialogs.js가 부른다.
		return () => { get('saved-status').textContent = `관심 목록을 합쳤습니다. 총 ${total}건입니다.`; };
	}
});
get('move').addEventListener('click', () => transfer.move(get('move')));
// 보던 탭은 남기고 나머지 조건만 지운다.
get('reset').addEventListener('click', () => {
	state = { tab: state.tab, q: '', free: false, saved: false };
	save(true);
	render();
	[...buttons].find(button => button.dataset.group === state.tab).focus();
});
window.addEventListener('popstate', () => {
	state = parseState(location.search);
	render();
});
// 카드와 표가 바뀌면 목록을 새로 만든다. 읽던 자료는 화면 위쪽 한 점만 보고 기억해 둔다.
function markReading() {
	// 폭이 넘어간 뒤의 배치와 창이 떠 있는 화면은 보지 않는다. 목록 맨 위에 있으면 비운다.
	if (media.matches !== narrow || document.querySelector('dialog[open]')) return;
	// 광고를 보던 중이면 다음 자료를 기억한다. 광고 위아래의 빈틈에 걸리지 않게 두 점을 본다.
	const hit = get('list').getBoundingClientRect().top < 0 && [60, 76].flatMap(y => document.elementsFromPoint(innerWidth / 2, y)).find(node => node.matches('#list > article, #list > .ad'));
	const card = hit && hit.matches('.ad') ? hit.nextElementSibling || hit.previousElementSibling : hit;
	reading = card ? card.dataset.url : null;
}
for (const type of ['scroll', 'resize']) window.addEventListener(type, markReading, { passive: true });
function relayout() {
	if (state.tab === 'news' || media.matches === narrow) return;
	const from = document.activeElement?.closest('#list > article');
	const kind = from && ['.star', '.toggle', '.source', '.share-record', '.calendar', '.report'].find(name => document.activeElement.matches(name));
	render();
	cardOf(reading)?.scrollIntoView({ block: 'start' });
	if (!kind) return;
	// 같은 단추가 없거나 접혀 있으면 '상세 보기', 넓은 화면이라 그것도 없으면 별로 간다.
	const card = cardOf(from.dataset.url);
	[kind, '.toggle', '.star'].map(name => card?.querySelector(name)).find(node => node?.getClientRects().length)?.focus({ preventScroll: true });
}
media.addEventListener('change', relayout);
render();
// 열어 둔 채 기본 글자 크기를 바꾸면 CSS만 넘어가고 change는 오지 않아 상세를 못 열 수 있다. 1rem 크기를 함께 지켜본다.
const rem = element('span');
rem.style.cssText = 'position:fixed;width:1rem;visibility:hidden';
document.body.append(rem);
new ResizeObserver(relayout).observe(rem);
get('loading').hidden = true;
transfer.receive();
loadNews();
// 켜 둔 채 날이 바뀌면 남은 날이 어제 기준으로 남는다. 다시 보일 때와 뒤로 가기로 되살아날 때 새로 고친다.
const reloadOnNewDay = () => { if (!document.hidden && todayKorea() !== today) location.reload(); };
document.addEventListener('visibilitychange', reloadOnNewDay);
window.addEventListener('pageshow', reloadOnNewDay);
