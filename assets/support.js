// 개발자 뉴스 탭의 지원 종료 일정 화면. 상태, 검색, 정렬은 support-data.js가 정하고 여기서는 그리기만 한다.
import { SUPPORT } from '../data/support.js?v=site-version';
import { element, icon, link } from './dom.js?v=site-version';
import { selectSupport, shownVersion, supportSchedule, versionLine } from './support-data.js?v=site-version';

const { products, nextText } = supportSchedule(SUPPORT);
// 사용자가 펼친 제품과 지난 버전은 다시 그려도 펼쳐 둔다.
const opened = new Set();
const openedPast = new Set();
// 하나만 남아 저절로 펼친 제품을 접으면, 같은 검색어로 다시 그릴 때는 접어 둔다.
let closed = '';

export const findSupport = ({ q, kind, sort }) => selectSupport(products, { q, kind, sort });

// 소식 화면에서 일정 화면으로 가는 한 줄 단추다.
function rowButton(text, open) {
	const button = element('button', 'support-next');
	button.type = 'button';
	button.append(element('span', '', text), icon('right'));
	button.addEventListener('click', open);
	return button;
}

export const supportResultsButton = (count, open) => rowButton(`지원 종료 일정에서 ${count}개 제품 보기`, open);

// 날짜가 연도와 월 사이에서 갈리지 않게 날짜 안의 공백만 붙임 공백으로 바꾼다.
export const nextSupportButton = open => rowButton('다음 종료: ' + (nextText || '안내할 일정이 없습니다').replace(/\d{4}년 \d{1,2}월( \d{1,2}일)?/g, date => date.replaceAll(' ', '\u00a0')), open);

function badge(status) {
	const node = element('span', 'support-status', status);
	node.dataset.status = status;
	return node;
}

// 좁은 화면에서 행을 다시 배치해도 표로 읽히도록 역할을 직접 적는다.
function versionTable(label, versions, matched) {
	const part = (tag, role, text, className = '') => {
		const node = element(tag, className, text);
		node.setAttribute('role', role);
		return node;
	};
	const row = (...cells) => { const node = part('tr', 'row'); node.append(...cells); return node; };
	const head = part('thead', 'rowgroup');
	head.append(row(...['버전', '끝나는 날', '상태'].map(name => { const cell = part('th', 'columnheader', name); cell.scope = 'col'; return cell; })));
	const body = part('tbody', 'rowgroup');
	body.append(...versions.map(version => {
		const title = part('th', 'rowheader', version.name);
		title.scope = 'row';
		const status = part('td', 'cell');
		status.append(badge(version.status));
		const line = row(title, part('td', 'cell', version.label), status);
		if (matched.includes(version.name)) line.className = 'hit';
		return line;
	}));
	const table = part('table', 'table', null, 'support-table');
	// 숨긴 caption은 접근성 트리에 빈 행으로 끼어들어, 표 이름은 속성으로 준다.
	table.setAttribute('aria-label', label);
	table.append(head, body);
	const frame = element('div', 'support-frame');
	frame.append(table);
	return frame;
}

// 접고 펼치는 상자. 사용자가 누른 것만 기억해야 해서 toggle이 아니라 click을 듣는다.
function disclosure(className, open, remember, ...label) {
	const details = element('details', className);
	details.open = open;
	const summary = element('summary');
	summary.append(...label, icon('down'));
	summary.addEventListener('click', () => remember(!details.open));
	details.append(summary);
	return details;
}

// 지난 버전은 접어 두되, 지원 중인 버전이 없으면 바로 보인다.
function pastVersions({ slug, name, current, past, matched }) {
	const table = versionTable(name + ' 지난 버전 지원 종료 일정', past, matched);
	if (!current.length) return table;
	const open = openedPast.has(slug) || past.some(version => matched.includes(version.name));
	const box = disclosure('support-past', open, next => openedPast[next ? 'add' : 'delete'](slug), element('span', '', `지난 버전 ${past.length}개`));
	box.firstElementChild.className = 'button';
	box.append(table);
	return box;
}

function productItem(product, single, query) {
	const { slug, name, basis, url, checked, current, past, matched, missing } = product;
	const version = shownVersion(product);
	const searched = !!version && matched.includes(version.name);
	const line = element('span', 'support-line');
	if (missing) line.append(element('span', '', `${missing} 버전은 실려 있지 않습니다`));
	if (version && (!missing || searched)) {
		const text = element('span');
		text.append(element('b', '', version.name), versionLine(version, searched).slice(version.name.length));
		line.append(text);
		if (['곧 종료', '확인 필요'].includes(version.status) || (searched && version.status === '지원 종료')) line.append(badge(version.status));
	} else if (!version && !missing) line.append(element('span', '', '종료일 미발표'));
	const heading = element('span', 'support-title');
	heading.append(element('h3', '', name), line);

	const open = opened.has(slug) || (single && closed !== `${slug} ${query}`);
	const details = disclosure('support-item', open, next => {
		if (next) opened.add(slug);
		else {
			opened.delete(slug);
			closed = `${slug} ${query}`;
		}
	}, heading);

	const official = link(url, '공식 링크');
	official.className = 'text-link';
	official.setAttribute?.('aria-label', name + ' 공식 링크 (새 창)');
	const source = element('p', 'support-source');
	source.append(official, element('span', '', '확인일 ' + checked));
	const body = element('div', 'support-body');
	body.append(element('p', 'support-basis', basis));
	if (current.length) body.append(versionTable(name + ' 버전별 지원 종료 일정', current, matched));
	if (past.length) body.append(pastVersions(product));
	body.append(source);
	details.append(body);
	return details;
}

function emptyResult({ clearSearch, newsCount, showNews }) {
	const box = element('div', 'empty');
	const clear = element('button', 'button');
	clear.type = 'button';
	clear.append(element('span', '', '검색 지우기'));
	clear.addEventListener('click', clearSearch);
	box.append(element('strong', '', '검색어에 맞는 제품이 없습니다'), clear);
	if (newsCount) {
		const news = element('button', 'text-link', `소식에서 ${newsCount}건 보기`);
		news.type = 'button';
		news.addEventListener('click', showNews);
		box.append(news);
	}
	return box;
}

export function renderSupport(list, found, query, actions) {
	list.append(element('h2', 'sr', '제품별 지원 종료 일정'));
	if (!found.length) list.append(emptyResult(actions));
	list.append(...found.map(product => productItem(product, found.length === 1, query)));
	const note = element('p', 'support-note', '새 버전과 날짜 변경은 ');
	const source = link('https://endoflife.date/', 'endoflife.date');
	source.className = 'text-link';
	note.append(source, '(MIT)와 매일 비교해 공식 페이지에서 다시 확인합니다.');
	list.append(note);
}
