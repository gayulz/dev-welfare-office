export const names = { benefits: '복지 지원', events: '행사와 대회', learning: '무료 학습', certificates: '자격증' };
const groups = Object.keys(names);
// 작은 분류 표는 여기 한 곳에만 둔다.
const subNames = {
	benefits: ['국비 재직자', '국비 구직자', '무료 개발 도구', '오픈소스 참여', '계약과 임금', '그 밖의 지원'],
	events: ['컨퍼런스', '해커톤', '공모전'],
	learning: ['대학 강의', '학습 사이트', '체험형 학습', 'PDF와 전자책'],
	certificates: ['국가기술', '국가공인', '민간', '해외']
};
// 작은 분류 단추에 보이는 글자만 바꾼다. 값, 주소의 sub, 자료의 이름은 위 표 그대로다.
export const subLabels = { '국비 재직자': '재직자 국비', '국비 구직자': '구직자 국비' };
const labels = { benefits: '지원 대상', events: '일정과 장소', learning: '학습 정보', certificates: '이용 조건' };
const languages = ['한국어', '영어'];
const levels = ['입문', '중급', '고급'];
export const todayKorea = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
export const validDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
const dateText = value => value ? value.replaceAll('-', '.') : '';
const daysUntil = (date, today) => (Date.parse(date) - Date.parse(today)) / 86400000;
const eventDeadline = (applyBy, today) => applyBy && (applyBy < today ? '접수 마감 지남' : applyBy === today ? '오늘 접수 마감' : '접수 마감 ' + dateText(applyBy));
// 이용 조건을 잇는다. 마지막이 아닌 값의 마침표는 뗀다.
const joinTerms = values => values.filter(Boolean).map((value, index, list) => index < list.length - 1 ? value.replace(/\.$/, '') : value).join('\u00a0/ ');

// 첫 작은 분류(화면에 보이는 분류)가 해커톤이나 공모전이면 대회다.
const isContest = item => ['해커톤', '공모전'].includes(item.subs?.[0]);

// 대회는 접수 마감이 지나면, 모든 행사는 끝난 날이 지나면 숨긴다.
function showEvent(item, today) {
	const end = item.endDate || item.startDate;
	return !(end && end < today) && !(isContest(item) && item.applyBy && item.applyBy < today);
}

function recruitText({ applyStart, applyBy }, today) {
	if (!applyStart && !applyBy) return '';
	if (applyBy && applyBy < today) return '이번 모집 마감';
	if (applyStart && applyStart > today) return `다음 모집 ${dateText(applyStart)}${applyBy && applyBy !== applyStart ? '\u00a0~\u00a0' + dateText(applyBy) : ''}`;
	if (applyBy === today) return '오늘 모집 마감';
	return applyBy ? `모집 중\u00a0~\u00a0${dateText(applyBy)}` : '모집 중';
}

export function prepare(data, today = todayKorea()) {
	return groups.flatMap(group => (data[group] || []).filter(item => group !== 'events' || showEvent(item, today)).map((item, order) => {
		const rounds = (item.rounds || []).filter(round => (round.applyStart || round.applyEnd) && (!round.applyEnd || round.applyEnd >= today)).sort((a, b) => {
			const aOpen = !!a.applyStart && a.applyStart <= today;
			const bOpen = !!b.applyStart && b.applyStart <= today;
			return Number(bOpen) - Number(aOpen) || (a.applyStart || '9999').localeCompare(b.applyStart || '9999');
		});
		const round = group === 'certificates' ? rounds[0] : undefined;
		const [start, end] = group === 'certificates' ? [round?.applyStart, round?.applyEnd]
			: group === 'benefits' || group === 'events' ? [item.applyStart, item.applyBy] : [];
		const expired = end && end < today;
		const applyStart = expired ? '' : start || '';
		const applyEnd = expired ? '' : end || '';
		const daysLeft = applyEnd ? daysUntil(applyEnd, today) : null;
		const phase = !applyStart ? '' : applyStart > today ? '접수 전' : '접수 중';
		const closesToday = round?.applyEnd === today;
		const contest = isContest(item);
		const deadline = eventDeadline(item.applyBy, today);
		const period = item.startDate ? dateText(item.startDate) + (item.endDate && item.endDate !== item.startDate ? '\u00a0~ ' + dateText(item.endDate) : '') : '';
		// 접수 마감이 있는 대회는 일정 자리에 마감을 쓰고, 대회 기간은 '진행'을 붙여 조건으로 옮긴다.
		const byDeadline = contest && !!deadline;
		const held = period && '진행 ' + period;
		const kindText = contest ? { recurring: '정기 대회', directory: '대회 모음' } : { recurring: '정기 행사', directory: '행사 모음' };
		const eventSchedule = byDeadline ? deadline : period || kindText[item.kind] || '일정 미발표';
		const schedule = group === 'events' ? eventSchedule : group === 'benefits' ? recruitText(item, today) : group === 'certificates' ? (round && !round.applyStart ? `접수 시작일 미발표${round.name ? ' ' + round.name : ''} / ${closesToday ? '오늘 접수 마감' : '접수 마감 ' + dateText(round.applyEnd)}` : round ? `${closesToday ? '오늘 접수 마감' : round.applyStart <= today ? '접수 중' : '다음 접수'}${round.name ? ' ' + round.name : ''} ${dateText(round.applyStart)}${round.applyEnd && round.applyEnd !== round.applyStart ? '\u00a0~\u00a0' + dateText(round.applyEnd) : ''}` : '다음 일정 미발표') : '';
		const examDates = group === 'certificates' && round?.examDate ? `시험 ${dateText(round.examDate)}${round.examEnd && round.examEnd !== round.examDate ? '\u00a0~\u00a0' + dateText(round.examEnd) : ''}` : '';
		// 대표 회차 말고도 남은 접수 일정이 있으면 알린다. 이 안내 문장은 검색어에 넣지 않는다.
		const others = group === 'certificates' && rounds.length > 1 ? `다른 접수 일정 ${rounds.length - 1}건은 공식 링크에서 확인하세요` : '';
		const noTerms = '공식 페이지에서 확인';
		// 난이도 '초급'은 여기서 '입문'으로 바꿔 조건, 거르기, 정적 페이지가 같은 값을 쓴다. 원자료는 자동 수집이 써서 그대로 둔다.
		const level = typeof item.level === 'string' ? item.level.replaceAll('초급', '입문') : item.level;
		const condition = joinTerms({ benefits: [item.target], events: byDeadline ? [deadline, held, item.place] : [schedule, item.place, deadline], learning: [item.field, item.language, level], certificates: [item.kind, item.target, item.validity] }[group]) || noTerms;
		const conditionMobile = group === 'events' ? (byDeadline ? [held, item.place] : [item.place, deadline]).filter(Boolean).join('\u00a0/ ') : condition;
		// 날짜 줄에 마감을 쓰는 행사는 카드 조건에서 마감을 빼고, 날짜 줄에서 밀려난 행사 날짜를 적는다.
		const dated = group === 'events' && !!applyEnd;
		const cardCondition = dated ? joinTerms([byDeadline ? held : schedule, item.place]) || noTerms : condition;
		const cardConditionMobile = dated ? joinTerms([byDeadline ? held : period ? '행사 ' + period : schedule, item.place]) : conditionMobile;
		// 이름을 바꾼 것은 옛 이름으로도 찾는다. 작은 분류는 낱말을 따로 맞춰서 순서를 바꿔도 찾힌다.
		const oldNames = [group === 'events' && item.applyBy && '신청 마감', typeof level === 'string' && level.includes('입문') && '초급'].filter(Boolean);
		const keywords = [names[group], ...Object.entries(item).filter(([key, value]) => key !== 'url' && typeof value === 'string').map(([, value]) => value), ...(item.tags || []), ...(item.subs || []), condition, schedule, examDates, ...oldNames].join(' ').replaceAll('\u00a0', ' ').normalize().toLowerCase();
		return {
			...item, level, subs: item.subs || [], order, group, category: (group === 'events' && item.subs?.[0]) || names[group], label: labels[group],
			condition, conditionMobile, cardCondition, cardConditionMobile, schedule, exam: [examDates, others].filter(Boolean).join(', '), checked: dateText(item.checkedAt), free: item.cost === '무료', keywords,
			roundName: round?.name || '', roundStart: round?.applyStart || '', roundOpen: !!round?.applyStart && round.applyStart <= today,
			applyStart, applyEnd, daysLeft, phase, examDate: round?.examDate || '', examEnd: round?.examEnd || ''
		};
	}));
}

export function datePill({ applyStart, daysLeft }, today) {
	if (applyStart > today) return { kind: 'before', text: `접수 D-${daysUntil(applyStart, today)}` };
	if (daysLeft != null) {
		return { kind: daysLeft <= 7 ? 'urgent' : 'due', text: daysLeft ? `마감 D-${daysLeft}` : '오늘 마감' };
	}
	return applyStart ? { kind: 'open', text: '접수 중' } : null;
}

const savedKey = 'dev-welfare-office-saved';
const seenKey = 'dev-welfare-office-seen';

function parseSaved(raw) {
	try {
		const value = JSON.parse(raw);
		return Array.isArray(value) ? [...new Set(value.filter(item => typeof item === 'string'))] : [];
	} catch { return []; }
}
export function readSaved(storage) {
	try { return parseSaved(storage.getItem(savedKey)); } catch { return []; }
}

export function toggleSaved(storage, url) {
	const saved = parseSaved(storage.getItem(savedKey));
	const next = saved.includes(url) ? saved.filter(item => item !== url) : [...saved, url];
	storage.setItem(savedKey, JSON.stringify(next));
	return next;
}

export function mergeSaved(storage, urls) {
	const saved = parseSaved(storage.getItem(savedKey));
	const next = [...new Set([...saved, ...urls])];
	storage.setItem(savedKey, JSON.stringify(next));
	return next;
}

function parseSeen(raw) {
	try {
		const seen = JSON.parse(raw);
		const strings = values => Array.isArray(values) && values.every(value => typeof value === 'string');
		return validDate(seen?.date) && [seen.urls, seen.titles, seen.fresh].every(strings) ? seen : null;
	} catch { return null; }
}

export function freshUrls(storage, items, today) {
	try {
		const seen = parseSeen(storage.getItem(seenKey));
		const urls = new Set(seen?.urls);
		const titles = new Set(seen?.titles);
		const fresh = new Set(seen?.date === today ? seen.fresh : []);
		const found = new Set();
		for (const { url, title } of items) {
			if (fresh.has(url) || (seen && !urls.has(url) && !titles.has(title))) found.add(url);
		}
		for (const { url, title } of items) {
			urls.add(url);
			titles.add(title);
		}
		for (const url of found) fresh.add(url);
		storage.setItem(seenKey, JSON.stringify({ date: today, urls: [...urls], titles: [...titles], fresh: [...fresh] }));
		return [...found];
	} catch { return []; }
}

function matchesLearning(row, { tab, lang, level }) {
	if (tab !== 'learning') return true;
	const language = typeof row.language === 'string' ? row.language : '';
	if (lang && language !== '과정마다 다름' && !language.includes(lang)) return false;
	if (!level || row.level === '모두') return true;
	if (typeof row.level !== 'string') return false;
	const range = row.level.trim().split(/\s*부터\s*/).map(value => levels.indexOf(value));
	const [first, last = first] = range;
	const rank = levels.indexOf(level);
	return range.length <= 2 && first >= 0 && first <= rank && rank <= last;
}

// 검색어와 제목을 같은 방식으로 낱말로 나눈다.
const searchTerms = text => text.normalize().trim().toLowerCase().split(/\s+/).filter(Boolean);

export function select(rows, state) {
	const terms = searchTerms(state.q || '');
	const fresh = state.fresh ? new Set(state.freshUrls) : null;
	const filtered = rows.filter(row => (state.tab === 'all' || row.group === state.tab) && (!state.sub || row.subs.includes(state.sub)) &&
		(!state.free || row.free) && (!state.saved || (state.savedUrls || []).includes(row.url)) && (!fresh || fresh.has(row.url)) &&
		(!state.due || (row.daysLeft != null && row.daysLeft >= 0 && row.daysLeft <= 30)) && matchesLearning(row, state) &&
		terms.every(term => row.keywords.includes(term)));
	if (state.tab === 'all') filtered.sort((a, b) => a.order - b.order || groups.indexOf(a.group) - groups.indexOf(b.group));
	else if (state.tab === 'events') filtered.sort((a, b) => {
		const rank = item => item.kind === 'directory' ? 2 : item.kind === 'recurring' ? 1 : 0;
		// 대회는 접수 마감이 급한 순서가 보이도록 마감일을 먼저 쓴다.
		const date = item => (isContest(item) && item.applyBy) || item.startDate || '9999';
		return rank(a) - rank(b) || date(a).localeCompare(date(b)) || a.order - b.order;
	});
	else if (state.tab === 'certificates') filtered.sort((a, b) => Number(b.roundOpen) - Number(a.roundOpen) || (a.roundStart || '9999').localeCompare(b.roundStart || '9999') || a.order - b.order);
	// 공유 주소는 제목을 검색어로 쓰므로 제목이 똑같은 자료를 맨 앞에 둔다. 마감순일 때는 마감순을 지킨다.
	const exact = terms.join(' ');
	const isExact = row => searchTerms(row.title || '').join(' ') === exact;
	if (state.due) filtered.sort((a, b) => a.daysLeft - b.daysLeft);
	else if (exact) filtered.sort((a, b) => isExact(b) - isExact(a));
	return filtered;
}

export function countRows(rows, state) {
	// 탭 숫자는 언어와 난이도를 빼고, 작은 분류 숫자는 고른 작은 분류만 빼고 센다.
	const found = select(rows, { ...state, tab: 'all', sub: '' });
	const tabs = Object.fromEntries(['all', ...groups].map(tab => [tab, found.filter(row => tab === 'all' || row.group === tab).length]));
	const current = state.tab === 'all' ? found : found.filter(row => row.group === state.tab && matchesLearning(row, state));
	const subs = (subNames[state.tab] || []).map(name => ({ name, count: current.filter(row => row.subs.includes(name)).length }));
	return { tabs, subs, total: current.length };
}

export function parseState(search) {
	const params = new URLSearchParams(search);
	const tab = ['all', ...groups, 'news'].includes(params.get('tab')) ? params.get('tab') : 'all';
	const result = { tab, q: params.get('q') || '', free: params.get('free') === '1', saved: params.get('saved') === '1', due: tab !== 'news' && params.get('due') === '1' };
	if (tab === 'news' && validDate(params.get('date'))) result.date = params.get('date');
	if (subNames[tab]?.includes(params.get('sub'))) result.sub = params.get('sub');
	if (tab === 'learning' && languages.includes(params.get('lang'))) result.lang = params.get('lang');
	if (tab === 'learning' && levels.includes(params.get('level'))) result.level = params.get('level');
	return result;
}

export function stateUrl(state) {
	const params = new URLSearchParams();
	if (state.tab && state.tab !== 'all') params.set('tab', state.tab);
	if (subNames[state.tab]?.includes(state.sub)) params.set('sub', state.sub);
	if (state.q) params.set('q', state.q);
	if (state.free) params.set('free', '1');
	if (state.saved) params.set('saved', '1');
	if (state.tab !== 'news' && state.due) params.set('due', '1');
	if (state.tab === 'learning' && languages.includes(state.lang)) params.set('lang', state.lang);
	if (state.tab === 'learning' && levels.includes(state.level)) params.set('level', state.level);
	if (state.tab === 'news' && validDate(state.date)) params.set('date', state.date);
	return params.toString() ? '?' + params : './';
}

export function validNews(data) {
	const str = value => typeof value === 'string' && value.trim().length > 0;
	return Array.isArray(data) && data.every(post => post && validDate(post.date) && str(post.title) && str(post.intro) && Array.isArray(post.items) && post.items.every(item => item && str(item.title) && str(item.body) && ['kind', 'who', 'action'].every(key => !(key in item) || str(item[key])) && Array.isArray(item.sources) && item.sources.every(source => source && str(source.name) && safeUrl(source.url))));
}
export function safeUrl(value) {
	try { const url = new URL(value); return url.protocol === 'https:' ? url.href : ''; } catch { return ''; }
}

const newsHeading = post => [post.date, dateText(post.date), new Date(post.date + 'T00:00:00').toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }), post.title, post.intro];
const newsItemText = item => [item.kind, item.title, item.body, item.who, item.action, ...item.sources.map(source => source.name)];
const matchesNews = (values, terms) => { const text = values.join(' ').normalize().toLowerCase(); return terms.every(term => text.includes(term)); };

export function selectNews(news, query) {
	const terms = searchTerms(query);
	return news.filter(post => matchesNews([...newsHeading(post), ...post.items.flatMap(newsItemText)], terms)).sort((a, b) => b.date.localeCompare(a.date));
}

export function selectNewsItems(post, query) {
	const terms = searchTerms(query);
	return post.items.filter(item => matchesNews([...newsHeading(post), ...newsItemText(item)], terms));
}

export function openNewsDate(posts, date) {
	return posts.some(post => post.date === date) ? date : posts[0]?.date;
}

// 비용 글을 금액 목록과 끝의 괄호 설명으로 나눈다. 괄호 속 쉼표에서는 나누지 않는다.
// ponytail: 겹괄호는 다루지 않는다. 자료에 생기면 괄호 깊이를 세는 방식으로 바꾼다.
export function costParts(text = '') {
	const note = text.match(/\([^()]*\)$/)?.[0] || '';
	return { prices: text.slice(0, text.length - note.length).split(/,\s+(?![^()]*\))/).filter(Boolean), note };
}

// 카드와 표에서 비용을 어디에 적을지 정한다. 카드는 괄호 설명과 무료 학습의 '무료'를 상세 첫 줄(line)로 옮긴다.
// plain은 색 면 없이 적는 값이다. 무료 학습의 '무료'가 그렇고 표에서만 눈에 보인다.
export function costView(item, card) {
	const { prices, note } = costParts(item.cost);
	const plain = item.group === 'learning' && item.free;
	if (!card) return { prices, note, plain, line: null };
	if (plain) return { prices: [], note: '', plain, line: ['비용', item.cost] };
	return { prices, note: '', plain, line: note ? ['비용 안내', note.slice(1, -1)] : null };
}

// 지원 종료 일정. 끝나는 날 당일까지는 지원 중이고, 달까지만 나온 값은 그 달이 끝날 때까지 지원 중이다.
const SOON_DAYS = 90;
// 다음 달의 0일은 이번 달의 마지막 날이다.
const lastDay = ({ end, precision }) => precision === 'month' ? new Date(Date.UTC(...end.split('-').map(Number), 0)).toISOString().slice(0, 10) : end;

export function supportStatus(version, today) {
	const last = lastDay(version);
	// atLeast는 최소 보장 시점이라, 지난 뒤에는 끝났는지 알 수 없다.
	if (version.atLeast) return last < today ? '확인 필요' : '지원 중';
	if (last < today) return '지원 종료';
	return Date.parse(last) - Date.parse(today) <= SOON_DAYS * 86400000 ? '곧 종료' : '지원 중';
}

export function supportDate({ end, atLeast }) {
	const [year, month, day] = end.split('-').map(Number);
	const text = `${year}년 ${month}월${day ? ` ${day}일` : ''}`;
	return atLeast ? `최소 ${text}까지` : text;
}

const listFormat = new Intl.ListFormat('ko', { type: 'conjunction' });

export function supportSchedule(data, today = todayKorea()) {
	const products = data.products.map(product => ({ ...product, versions: product.versions.map(version => ({ ...version, label: supportDate(version), status: supportStatus(version, today) })) }));
	const coming = products.flatMap(product => product.versions.filter(version => !version.atLeast && lastDay(version) >= today).map(version => ({ title: `${product.name} ${version.name}`, label: version.label, last: lastDay(version) })));
	const first = coming.map(version => version.last).sort()[0];
	const next = coming.filter(version => version.last === first);
	// 같은 날 끝나는 버전은 모두 쓴다. 달까지만 나온 값이 섞이면 표기가 달라 나눠 잇는다.
	const nextText = [...new Set(next.map(version => version.label))].map(label => `${listFormat.format(next.filter(version => version.label === label).map(version => version.title))}, ${label}`).join(' / ');
	return { products, nextText, checked: dateText(data.checkedAt) };
}
