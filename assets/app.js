import { DATA } from '../data/resources.js?v=site-version';
import { SUPPORT } from '../data/support.js?v=site-version';
import { prepare, todayKorea, select, countRows, parseState, stateUrl, validNews, safeUrl, selectNews, selectNewsItems, openNewsDate, readSaved, toggleSaved, mergeSaved, freshUrls, costView, supportSchedule } from './catalog.js?v=site-version';
import { share, shareUrl, openSheet, inApp } from './share.js?v=site-version';
import { supportDetails } from './support.js?v=site-version';
import { calendarDates, googleCalendarUrl, calendarFile } from './calendar.js?v=site-version';
import { savedLink, readSavedLink, reportUrl } from './links.js?v=site-version';
import { setupCalendar, setupTransfer } from './dialogs.js?v=site-version';

const today = todayKorea();
const rows = prepare(DATA, today);
const get = id => document.getElementById(id);
const search = get('search');
const free = get('free');
const saved = get('saved');
const due = get('due');
const language = get('language');
const level = get('level');
let savedUrls;
try { savedUrls = readSaved(localStorage); } catch { savedUrls = []; }
// 지금 목록에 있는 관심만 센다. 지난 행사처럼 숨은 것은 옮기지 않는다.
const known = new Set(rows.map(row => row.url));
const favorites = () => savedUrls.filter(url => known.has(url));
let freshList = [];
try { freshList = freshUrls(localStorage, rows, today); } catch {}
const fresh = new Set(freshList);
// 다시 그려도 펼쳐 둔 상세는 그대로 둔다.
const expanded = new Set();
const buttons = document.querySelectorAll('[data-group]');
const media = matchMedia('(max-width: 959px)');
let state = parseState(location.search);
let news = null;
let newsFailed = false;
let newsLoaded = false;
const view = () => ({ ...state, savedUrls, freshUrls: freshList });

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
		const value = part.dataset.key === 'condition' ? item[media.matches ? 'cardConditionMobile' : 'cardCondition'] : item[part.dataset.key] || '';
		part.textContent = value;
		part.hidden = !value;
	}
	if (fresh.has(item.url)) el.querySelector('h2').append(' ', newsElement('span', 'fresh-mark', '새 자료'));
	if (item.daysLeft != null || item.phase) dateLine(el.querySelector('.schedule'), item);
	const source = el.querySelector('.source');
	const href = safeUrl(item.url);
	if (href) {
		source.href = href;
		source.setAttribute('aria-label', item.title + ' 공식 링크 (새 창)');
	} else source.replaceWith(document.createTextNode('공식 링크 확인 필요'));
	el.querySelector('.terms').hidden = media.matches && !item.cardConditionMobile;
	const cost = el.querySelector('.cost');
	const { prices, note, plain, line } = costView(item, media.matches);
	const list = document.createElement('span');
	list.className = 'prices';
	list.append(...prices.flatMap((price, index) => index ? [' ', newsElement('span', '', price)] : [newsElement('span', '', price)]));
	cost.replaceChildren(list, ...note ? [' ', newsElement('small', '', note)] : []);
	cost.classList.toggle('plain', plain);
	cost.hidden = !prices.length;
	const detail = el.querySelector('.record-details');
	if (line) {
		const fee = newsElement('div', 'fee');
		fee.append(newsElement('b', '', line[0]), line[1]);
		detail.prepend(fee);
	}
	wireActions(el, item);
	const toggle = el.querySelector('.toggle');
	detail.id = 'detail-' + index;
	detail.hidden = media.matches && !expanded.has(item.url);
	toggle.setAttribute('aria-controls', detail.id);
	const updateToggle = () => {
		toggle.textContent = detail.hidden ? '상세 보기' : '상세 접기';
		toggle.setAttribute('aria-label', item.title + ' ' + toggle.textContent);
		toggle.setAttribute('aria-expanded', String(!detail.hidden));
	};
	updateToggle();
	toggle.addEventListener('click', () => {
		detail.hidden = !detail.hidden;
		if (detail.hidden) expanded.delete(item.url); else expanded.add(item.url);
		updateToggle();
	});
	if (!media.matches) el.querySelector('.overview').append(el.querySelector('.schedule'), el.querySelector('.exam'), el.querySelector('[data-key="summary"]'));
	return el;
}
// 상세의 공유, 정보 수정 요청, 캘린더 단추를 자료에 잇는다.
function wireActions(el, item) {
	const shareButton = el.querySelector('.share-record');
	shareButton.setAttribute('aria-label', item.title + ' 공유');
	shareButton.addEventListener('click', () => share(item.title, shareUrl({ tab: item.group, q: item.title }), shareButton));
	const report = el.querySelector('.report');
	report.href = reportUrl(item);
	report.setAttribute('aria-label', item.title + ' 정보가 달라요 (GitHub 계정 필요, 새 창)');
	const calendar = el.querySelector('.calendar');
	calendar.hidden = !calendarDates(item, today).length;
	calendar.setAttribute('aria-label', item.title + ' 캘린더에 넣기');
	calendar.addEventListener('click', () => openCalendar(item, calendar));
}
// 접수 날짜를 아는 자료의 날짜 줄은 접수 상태, 회차, 접수 기간, 남은 날로 다시 짠다. 시작일을 모르면 상태를 붙이지 않는다.
function dateLine(line, item) {
	const dot = date => date.replaceAll('-', '.');
	const parts = [];
	const add = (className, text) => text && parts.push(newsElement('span', className, text));
	add(item.phase === '접수 전' ? 'phase before' : 'phase', item.phase);
	// 마감을 모르는 행사의 원래 줄은 행사 날짜라서 지우지 않고 접수 상태만 앞에 붙인다.
	if (item.daysLeft == null && item.group === 'events') { line.prepend(...parts, ' '); return; }
	add('', item.roundName);
	const start = item.applyStart && dot(item.applyStart) + ' ~';
	if (item.daysLeft == null) add('', start);
	else {
		const end = newsElement('time', '', dot(item.applyEnd) + (item.applyStart || !item.daysLeft ? '' : ' 마감'));
		end.dateTime = item.applyEnd;
		const deadline = newsElement('span', 'deadline');
		// 기간은 한 덩어리로 묶어, 좁은 화면에서 물결표가 줄 끝에 남지 않게 한다.
		if (start) deadline.append(newsElement('span', '', start), ' ');
		deadline.append(end, ' ', newsElement('span', item.daysLeft <= 7 ? 'days urgent' : 'days', item.daysLeft ? 'D-' + item.daysLeft : '오늘 마감'));
		parts.push(deadline);
	}
	line.classList.add('has-date');
	line.hidden = false;
	line.replaceChildren(...parts.flatMap(node => [node, ' ']));
}
const newsIcons = {
	calendar: 'M4 5h16v16H4zM8 3v5m8-5v5M4 11h16M8 15h2m4 0h2m-8 3h2',
	archive: 'M3 4h18v5H3zM5 9v11h14V9m-9 4h4',
	share: 'M8 11l8-5M8 13l8 5M8 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0M22 19a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
	safe: 'M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM12 7v5m0 4h.01',
	tool: 'M15 3a6 6 0 0 0-6 8L3 17a2.8 2.8 0 0 0 4 4l6-6a6 6 0 0 0 8-7l-4 3-4-4 3-4z',
	blog: 'M12 6C9 4 6 4 2 4v14c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2Zm0 0v14',
	misc: 'M4 3h16v18H4zM8 8h8M8 12h8M8 16h5',
	plus: 'M4 12h16m-8-8v16', minus: 'M4 12h16', down: 'm5 9 7 7 7-7', right: 'm9 5 7 7-7 7'
};
const newsKinds = new Map([['보안', 'safe'], ['도구와 서비스', 'tool'], ['기술 블로그', 'blog']]);
function newsIcon(name) {
	const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
	for (const [key, value] of Object.entries({ viewBox: '0 0 24 24', width: '19', height: '19', fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) svg.setAttribute(key, value);
	const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
	path.setAttribute('d', newsIcons[name]); svg.append(path);
	return svg;
}
function newsElement(tag, className, text) {
	const node = document.createElement(tag);
	if (className) node.className = className;
	if (text != null) node.textContent = text;
	return node;
}
// 뉴스 목록 밖에 두어 다시 그려도 펼친 상태가 남고, 뉴스를 불러오지 못해도 보인다.
const support = supportDetails(supportSchedule(SUPPORT), { element: newsElement, icon: newsIcon, link });
get('news').prepend(support);
const newsDateText = date => new Date(date + 'T00:00:00').toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
function visitNews(node) {
	if (node.tagName === 'H2') node.tabIndex = -1;
	node.focus({ preventScroll: true });
	node.closest('.news-mast, .news-story').scrollIntoView({ block: 'start' });
}
function showNewsPost(date, itemIndex) {
	state.date = date;
	state.q = '';
	save(true);
	render();
	if (itemIndex != null) {
		const button = get('news-list').querySelector(`[data-news-index="${itemIndex}"]`);
		if (button) { button.click(); visitNews(button); }
	} else visitNews(get('news-headline'));
}
function renderNews() {
	const list = get('news-list');
	list.replaceChildren();
	get('news-actions').hidden = true;
	support.hidden = !!state.q.trim();
	get('count-label').textContent = state.q.trim() ? '검색 결과' : '소식';
	if (newsFailed) { list.textContent = '뉴스를 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.'; get('count').textContent = '확인 불가'; return; }
	if (!newsLoaded) { list.textContent = '뉴스를 불러오는 중입니다.'; get('count').textContent = ''; return; }
	if (!news.length) { list.textContent = '아직 올라온 글이 없습니다'; get('count').textContent = '0건'; return; }
	const posts = selectNews(news, '');
	const current = posts.find(post => post.date === openNewsDate(posts, state.date));
	if (state.q.trim()) {
		const heading = newsElement('div', 'news-results-head');
		const clear = newsElement('button', 'text-link', '검색 지우기');
		clear.type = 'button';
		clear.addEventListener('click', () => { state.q = ''; save(); render(); search.focus(); });
		heading.append(newsElement('h2', '', '검색 결과'), clear); list.append(heading);
		let count = 0;
		for (const post of selectNews(news, state.q)) {
			const matches = selectNewsItems(post, state.q);
			if (!matches.length) continue;
			const date = newsElement('time', 'news-result-date', newsDateText(post.date)); date.dateTime = post.date; list.append(date);
			for (const item of matches) {
				const hit = newsElement('button', 'news-hit', item.title); hit.type = 'button'; hit.append(newsIcon('right'));
				hit.addEventListener('click', () => showNewsPost(post.date, post.items.indexOf(item)));
				list.append(hit); count++;
			}
		}
		get('count').textContent = count + '건';
		if (!count) list.append(newsElement('p', 'empty', '검색어에 맞는 소식이 없습니다.'));
		return;
	}
	get('news-actions').hidden = false;
	get('count').textContent = current.items.length + '건';
	const mast = newsElement('div', 'news-mast');
	const byline = newsElement('div', 'news-byline');
	const date = newsElement('time', 'news-date', newsDateText(current.date)); date.dateTime = current.date; date.prepend(newsIcon('calendar'));
	const notice = newsElement('span', '', 'AI가 자료를 모아 정리한 글입니다. 자세한 내용은 출처의 원문을 확인해 주세요.');
	byline.append(date, notice);
	if (current !== posts[0]) {
		const latest = newsElement('button', 'text-link', '최신 글로'); latest.type = 'button'; latest.addEventListener('click', () => showNewsPost(posts[0].date)); byline.append(latest);
	}
	const title = newsElement('h2', '', current.title); title.id = 'news-headline';
	mast.append(byline, title, newsElement('p', 'news-intro', current.intro)); list.append(mast);
	const filters = newsElement('div', 'news-filters');
	const views = newsElement('div'); views.setAttribute('role', 'group'); views.setAttribute('aria-label', '소식 필터');
	const all = newsElement('button', '', `전체 ${current.items.length}`); all.type = 'button';
	const taskCount = current.items.filter(item => item.action).length;
	const tasks = newsElement('button', '', `할 일만 ${taskCount}`); tasks.type = 'button'; tasks.hidden = !taskCount || taskCount === current.items.length;
	const expand = newsElement('button', 'news-expand'); expand.type = 'button'; expand.hidden = !current.items.length;
	views.append(all, tasks); filters.append(views, expand); list.append(filters);
	const entries = current.items.map((item, index) => {
		const row = newsElement('section', 'news-story');
		const heading = newsElement('h3');
		const button = newsElement('button'); button.type = 'button'; button.dataset.newsIndex = index;
		const key = newsKinds.get(item.kind) || 'misc';
		const topic = newsElement('span', 'news-topic ' + key, key === 'misc' ? '일반 소식' : item.kind); topic.prepend(newsIcon(key));
		const content = newsElement('div', 'news-copy'); content.id = 'news-story-' + index;
		button.setAttribute('aria-controls', content.id);
		button.append(topic, newsElement('span', '', item.title), newsIcon('plus'));
		content.append(newsElement('p', '', item.body));
		for (const [label, value, cls] of [['해당하는 경우', item.who, 'news-who'], ['할 일', item.action, 'news-step']]) {
			if (!value) continue;
			const fact = newsElement('div', cls); fact.append(newsElement('strong', '', label), newsElement('p', '', value)); content.append(fact);
		}
		const sources = newsElement('div', 'sources');
		for (const source of item.sources) { const original = link(source.url, source.name + ' 원문'); original.className = 'text-link'; sources.append(original); }
		content.append(sources);
		function open(value) { content.hidden = !value; button.setAttribute('aria-expanded', String(value)); button.lastElementChild.replaceWith(newsIcon(value ? 'minus' : 'plus')); }
		open(false);
		button.addEventListener('click', () => { open(content.hidden); updateExpand(); });
		heading.append(button); row.append(heading, content); list.append(row);
		return { item, row, content, open };
	});
	function updateExpand() {
		const expanded = entries.every(entry => entry.row.hidden || !entry.content.hidden);
		expand.textContent = expanded ? '모두 접기' : '모두 펼치기'; expand.append(newsIcon('down')); expand.setAttribute('aria-expanded', String(expanded));
	}
	function filter(onlyTasks) {
		all.setAttribute('aria-pressed', String(!onlyTasks)); tasks.setAttribute('aria-pressed', String(onlyTasks));
		for (const entry of entries) entry.row.hidden = onlyTasks && !entry.item.action;
		updateExpand();
	}
	all.addEventListener('click', () => filter(false)); tasks.addEventListener('click', () => filter(true));
	expand.addEventListener('click', () => { const value = expand.getAttribute('aria-expanded') === 'false'; for (const entry of entries) if (!entry.row.hidden) entry.open(value); updateExpand(); });
	filter(false);
}
get('news-past').prepend(newsIcon('archive'));
get('news-share').prepend(newsIcon('share'));
get('news-past').addEventListener('click', () => {
	const dates = get('news-dates'); dates.replaceChildren();
	const posts = selectNews(news, '');
	const selected = openNewsDate(posts, state.date);
	for (const post of posts) {
		const button = newsElement('button'); button.type = 'button';
		if (post.date === selected) button.setAttribute('aria-current', 'date');
		const date = newsElement('time', '', newsDateText(post.date)); date.dateTime = post.date;
		button.append(date, newsElement('span', '', post.title));
		button.addEventListener('click', () => { get('news-archive').close(); showNewsPost(post.date); }); dates.append(button);
	}
	get('news-archive').showModal();
});
get('news-share').addEventListener('click', () => {
	const posts = selectNews(news, '');
	const post = posts.find(item => item.date === openNewsDate(posts, state.date));
	if (post) share(post.title, shareUrl({ tab: 'news', date: post.date }), get('news-share'));
});
function updateSubs(subs, total) {
	const box = get('subs');
	box.hidden = !subs.length;
	if (!subs.length) return;
	// 누른 단추의 초점이 사라지지 않게, 단추는 탭이 바뀔 때만 새로 만든다.
	if (box.dataset.tab !== state.tab) {
		box.dataset.tab = state.tab;
		box.replaceChildren(...['', ...subs.map(sub => sub.name)].map(name => {
			const button = newsElement('button'); button.type = 'button'; button.dataset.sub = name;
			button.append(newsElement('span', '', name || '전체'), ' ', newsElement('span', 'number'));
			button.addEventListener('click', () => {
				if ((state.sub || '') === name) return;
				if (name) state.sub = name; else delete state.sub;
				save(true); render();
			});
			return button;
		}));
	}
	const counts = [total, ...subs.map(sub => sub.count)];
	[...box.children].forEach((button, index) => {
		button.setAttribute('aria-pressed', String(button.dataset.sub === (state.sub || '')));
		button.lastElementChild.textContent = counts[index];
	});
}
function updateCounts() {
	const isNews = state.tab === 'news';
	const { tabs, subs, total } = countRows(rows, view());
	for (const button of buttons) {
		const number = button.querySelector('.number');
		if (number) number.textContent = tabs[button.dataset.group];
	}
	updateSubs(subs, total);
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
	get('empty-message').textContent = !isNews && state.saved && !savedUrls.length ? '별을 누르면 관심 자료가 여기에 모입니다.' : '검색어나 선택한 조건에 맞는 결과가 없습니다.';
}
function render() {
	get('saved-status').textContent = '';
	search.value = state.q;
	free.checked = state.free;
	saved.checked = state.saved;
	due.checked = !!state.due;
	for (const [box, value] of [[language, state.lang], [level, state.level]]) {
		box.value = value || '';
		box.classList.toggle('active', !!value);
	}
	const isNews = state.tab === 'news';
	get('checks').hidden = isNews;
	get('study-selects').hidden = state.tab !== 'learning';
	get('news-actions').hidden = true;
	get('count-label').textContent = '검색 결과';
	// 좁은 화면에서는 검색칸이 건수와 한 줄을 나눠 써서 안내 글을 줄인다.
	search.placeholder = isNews ? '뉴스 제목과 내용 검색' : matchMedia('(max-width: 26rem)').matches ? '자료명, 기관 검색' : '자료명, 기관, 키워드 검색';
	get('catalog').hidden = isNews;
	get('news').hidden = !isNews;
	get('empty').hidden = true;
	for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.group === state.tab));
	updateCounts();
	if (isNews) { renderNews(); return; }
	get('list').replaceChildren(...select(rows, view()).map(record));
}
for (const button of buttons) button.addEventListener('click', () => {
	if (state.tab === button.dataset.group) return;
	state.tab = button.dataset.group;
	delete state.date;
	delete state.sub;
	delete state.lang;
	delete state.level;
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
due.addEventListener('change', () => { state.due = due.checked; save(); render(); });
for (const [key, box] of [['lang', language], ['level', level]]) box.addEventListener('change', () => {
	if (box.value) state[key] = box.value; else delete state[key];
	save(); render();
});
// 새 자료만 보기는 방문마다 다른 것이라 주소에 남기지 않는다.
get('fresh').addEventListener('click', () => { state.fresh = !state.fresh; render(); });
const openCalendar = setupCalendar({ openSheet, element: newsElement, calendarDates, googleCalendarUrl, calendarFile, today });
const transfer = setupTransfer({
	share, openSheet, savedLink, readSavedLink, mergeSaved, inApp, rows, favorites,
	onMerged(next, total) {
		savedUrls = next;
		state = { tab: 'all', q: '', free: false, saved: true };
		save(); render();
		get('saved-status').textContent = `관심 목록을 합쳤습니다. 총 ${total}건입니다.`;
	}
});
get('move').addEventListener('click', () => transfer.move(get('move')));
get('reset').addEventListener('click', () => { state = { tab: 'all', q: '', free: false, saved: false }; save(true); render(); search.focus(); });
window.addEventListener('popstate', () => { state = parseState(location.search); render(); });
media.addEventListener('change', () => { if (state.tab !== 'news') render(); });
render();
get('loading').hidden = true;
transfer.receive();
fetch('data/news.json', { cache: 'no-store' }).then(response => { if (!response.ok) throw new Error(); return response.json(); }).then(data => {
	if (!validNews(data)) throw new Error();
	news = data;
}).catch(() => { newsFailed = true; }).finally(() => { newsLoaded = true; if (state.tab === 'news') render(); });
