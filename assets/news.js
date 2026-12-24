import { SUPPORT } from '../data/support.js?v=site-version';
import { openNewsDate, selectNews, selectNewsItems, supportSchedule, validNews } from './catalog.js?v=site-version';
import { element, get, icon, link } from './dom.js?v=site-version';
import { share, shareUrl } from './share.js?v=site-version';
import { supportDetails } from './support.js?v=site-version';

let news = null;
let newsFailed = false;
let newsLoaded = false;
const newsKinds = new Map([['보안', 'safe'], ['도구와 서비스', 'tool'], ['기술 블로그', 'blog']]);
const newsDateText = date => new Date(date + 'T00:00:00').toLocaleDateString('ko-KR', {
	year: 'numeric', month: 'long', day: 'numeric', weekday: 'long'
});

function visitNews(node) {
	if (node.tagName === 'H2') node.tabIndex = -1;
	node.focus({ preventScroll: true });
	node.closest('.news-mast, .news-story').scrollIntoView({ block: 'start' });
}

function renderResults(list, query, showNewsPost, clearSearch) {
	const heading = element('div', 'news-results-head');
	const clear = element('button', 'text-link', '검색 지우기');
	clear.type = 'button';
	clear.addEventListener('click', clearSearch);
	heading.append(element('h2', '', '검색 결과'), clear);
	list.append(heading);
	let count = 0;
	for (const post of selectNews(news, query)) {
		const matches = selectNewsItems(post, query);
		if (!matches.length) continue;
		const date = element('time', 'news-result-date', newsDateText(post.date));
		date.dateTime = post.date;
		list.append(date);
		for (const item of matches) {
			const hit = element('button', 'news-hit', item.title);
			hit.type = 'button';
			hit.append(icon('right'));
			hit.addEventListener('click', () => showNewsPost(post.date, post.items.indexOf(item)));
			list.append(hit);
			count++;
		}
	}
	get('count').textContent = count + '건';
	if (!count) list.append(element('p', 'empty', '검색어에 맞는 소식이 없습니다.'));
}

function renderMast(list, current, latest, showNewsPost) {
	const mast = element('div', 'news-mast');
	const byline = element('div', 'news-byline');
	const date = element('time', 'news-date', newsDateText(current.date));
	date.dateTime = current.date;
	date.prepend(icon('calendar'));
	const notice = element('span', '', 'AI가 자료를 모아 정리한 글입니다. 자세한 내용은 출처의 원문을 확인해 주세요.');
	byline.append(date, notice);
	if (current !== latest) {
		const button = element('button', 'text-link', '최신 글로');
		button.type = 'button';
		button.addEventListener('click', () => showNewsPost(latest.date));
		byline.append(button);
	}
	const title = element('h2', '', current.title);
	title.id = 'news-headline';
	mast.append(byline, title, element('p', 'news-intro', current.intro));
	list.append(mast);
}

function renderStory(list, item, index, updateExpand) {
	const row = element('section', 'news-story');
	const heading = element('h3');
	const button = element('button');
	button.type = 'button';
	button.dataset.newsIndex = index;
	const key = newsKinds.get(item.kind) || 'misc';
	const topic = element('span', 'news-topic ' + key, key === 'misc' ? '일반 소식' : item.kind);
	topic.prepend(icon(key));
	const content = element('div', 'news-copy');
	content.id = 'news-story-' + index;
	button.setAttribute('aria-controls', content.id);
	button.append(topic, element('span', '', item.title), icon('plus'));
	content.append(element('p', '', item.body));
	for (const [label, value, cls] of [['해당하는 경우', item.who, 'news-who'], ['할 일', item.action, 'news-step']]) {
		if (!value) continue;
		const fact = element('div', cls);
		fact.append(element('strong', '', label), element('p', '', value));
		content.append(fact);
	}
	const sources = element('div', 'sources');
	for (const source of item.sources) {
		const original = link(source.url, source.name + ' 원문');
		original.className = 'text-link';
		sources.append(original);
	}
	content.append(sources);
	function open(value) {
		content.hidden = !value;
		button.setAttribute('aria-expanded', String(value));
		button.lastElementChild.replaceWith(icon(value ? 'minus' : 'plus'));
	}
	open(false);
	button.addEventListener('click', () => {
		open(content.hidden);
		updateExpand();
	});
	heading.append(button);
	row.append(heading, content);
	list.append(row);
	return { item, row, content, open };
}

function renderFilters(list, items) {
	const filters = element('div', 'news-filters');
	const views = element('div');
	views.setAttribute('role', 'group');
	views.setAttribute('aria-label', '소식 필터');
	const all = element('button', '', `전체 ${items.length}`);
	all.type = 'button';
	const taskCount = items.filter(item => item.action).length;
	const tasks = element('button', '', `할 일만 ${taskCount}`);
	tasks.type = 'button';
	tasks.hidden = !taskCount || taskCount === items.length;
	const expand = element('button', 'news-expand');
	expand.type = 'button';
	expand.hidden = !items.length;
	views.append(all, tasks);
	filters.append(views, expand);
	list.append(filters);
	return { all, tasks, expand };
}

function renderStories(list, items) {
	const { all, tasks, expand } = renderFilters(list, items);
	const entries = items.map((item, index) => renderStory(list, item, index, updateExpand));

	function updateExpand() {
		const expanded = entries.every(entry => entry.row.hidden || !entry.content.hidden);
		expand.textContent = expanded ? '모두 접기' : '모두 펼치기';
		expand.append(icon('down'));
		expand.setAttribute('aria-expanded', String(expanded));
	}
	function filter(onlyTasks) {
		all.setAttribute('aria-pressed', String(!onlyTasks));
		tasks.setAttribute('aria-pressed', String(onlyTasks));
		for (const entry of entries) entry.row.hidden = onlyTasks && !entry.item.action;
		updateExpand();
	}
	all.addEventListener('click', () => filter(false));
	tasks.addEventListener('click', () => filter(true));
	expand.addEventListener('click', () => {
		const value = expand.getAttribute('aria-expanded') === 'false';
		for (const entry of entries) {
			if (!entry.row.hidden) entry.open(value);
		}
		updateExpand();
	});
	filter(false);
}

function newsFailure(retry) {
	const box = element('div', 'empty');
	const button = element('button', 'button');
	button.type = 'button';
	button.append(element('span', '', '다시 불러오기'));
	button.addEventListener('click', retry);
	box.append(element('p', '', '뉴스를 불러오지 못했습니다. 잠시 후 다시 확인해 주세요.'), button);
	return box;
}

function renderNews({ state, support, showNewsPost, clearSearch, retry }) {
	const list = get('news-list');
	list.replaceChildren();
	get('news-actions').hidden = true;
	support.hidden = !!state.q.trim();
	get('count-label').textContent = newsFailed ? '' : state.q.trim() ? '검색 결과' : '소식';
	if (newsFailed) {
		list.append(newsFailure(retry));
		get('count').textContent = '';
		return;
	}
	if (!newsLoaded) {
		list.textContent = '뉴스를 불러오는 중입니다.';
		get('count').textContent = '';
		return;
	}
	if (!news.length) {
		list.textContent = '아직 올라온 글이 없습니다';
		get('count').textContent = '0건';
		return;
	}
	const posts = selectNews(news, '');
	const current = posts.find(post => post.date === openNewsDate(posts, state.date));
	if (state.q.trim()) {
		renderResults(list, state.q, showNewsPost, clearSearch);
		return;
	}
	get('news-actions').hidden = false;
	get('count').textContent = current.items.length + '건';
	renderMast(list, current, posts[0], showNewsPost);
	renderStories(list, current.items);
}

function showArchive(date, showNewsPost) {
	const dates = get('news-dates');
	dates.replaceChildren();
	const posts = selectNews(news, '');
	const selected = openNewsDate(posts, date);
	for (const post of posts) {
		const button = element('button');
		button.type = 'button';
		if (post.date === selected) button.setAttribute('aria-current', 'date');
		const time = element('time', '', newsDateText(post.date));
		time.dateTime = post.date;
		button.append(time, element('span', '', post.title));
		button.addEventListener('click', () => {
			get('news-archive').close();
			showNewsPost(post.date);
		});
		dates.append(button);
	}
	// 사파리는 눌러도 단추에 초점을 주지 않으므로, 열기 전에 주어 닫을 때 브라우저가 돌려주게 한다.
	get('news-past').focus({ preventScroll: true });
	get('news-archive').showModal();
}

function sharePost(date) {
	const posts = selectNews(news, '');
	const post = posts.find(item => item.date === openNewsDate(posts, date));
	if (post) share(post.title, shareUrl({ tab: 'news', date: post.date }), get('news-share'));
}

function loadNews(getState, render) {
	return fetch('data/news.json', { cache: 'no-store' })
		.then(response => {
			if (!response.ok) throw new Error();
			return response.json();
		})
		.then(data => {
			if (!validNews(data)) throw new Error();
			news = data;
		})
		.catch(() => {
			newsFailed = true;
		})
		.finally(() => {
			newsLoaded = true;
			if (getState().tab === 'news') render();
		});
}

export function setupNews({ getState, save, render }) {
	// 뉴스 목록 밖에 두어 다시 그려도 펼친 상태가 남고, 뉴스를 불러오지 못해도 보인다.
	const support = supportDetails(supportSchedule(SUPPORT), { element, icon, link });
	get('news').prepend(support);

	function showNewsPost(date, itemIndex) {
		const state = getState();
		state.date = date;
		state.q = '';
		save(true);
		render();
		if (itemIndex != null) {
			const button = get('news-list').querySelector(`[data-news-index="${itemIndex}"]`);
			if (button) {
				button.click();
				visitNews(button);
			}
		} else visitNews(get('news-headline'));
	}
	function clearSearch() {
		getState().q = '';
		save();
		render();
		get('search').focus();
	}
	const draw = () => renderNews({ state: getState(), support, showNewsPost, clearSearch, retry });
	const load = () => loadNews(getState, render);

	// 다시 그리면 단추가 사라지므로 초점을 새로 그린 자리로 옮긴다.
	async function retry() {
		newsFailed = false;
		newsLoaded = false;
		draw();
		await load();
		if (getState().tab !== 'news') return;
		const headline = get('news-headline');
		if (headline) headline.tabIndex = -1;
		(headline || get('news-list').querySelector('button'))?.focus({ preventScroll: true });
	}
	get('news-past').prepend(icon('archive'));
	get('news-share').prepend(icon('share'));
	get('news-past').addEventListener('click', () => showArchive(getState().date, showNewsPost));
	get('news-share').addEventListener('click', () => sharePost(getState().date));
	return { renderNews: draw, loadNews: load };
}
