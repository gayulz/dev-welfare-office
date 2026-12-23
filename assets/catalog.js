export const names = { benefits: '복지 지원', events: '컨퍼런스', learning: '무료 학습', certificates: '자격증' };
const groups = Object.keys(names);
const labels = { benefits: '지원 대상', events: '일정과 장소', learning: '학습 정보', certificates: '이용 조건' };
export const todayKorea = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
export const validDate = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
const dateText = value => value ? value.replaceAll('-', '.') : '';

export function prepare(data, today = todayKorea()) {
	return groups.flatMap(group => (data[group] || []).filter(item => group !== 'events' || !(item.endDate || item.startDate) || (item.endDate || item.startDate) >= today).map((item, order) => {
		const rounds = (item.rounds || []).filter(round => (round.applyStart || round.applyEnd) && (!round.applyEnd || round.applyEnd >= today)).sort((a, b) => {
			const aOpen = !!a.applyStart && a.applyStart <= today;
			const bOpen = !!b.applyStart && b.applyStart <= today;
			return Number(bOpen) - Number(aOpen) || (a.applyStart || '9999').localeCompare(b.applyStart || '9999');
		});
		const round = rounds[0];
		const eventSchedule = item.startDate ? dateText(item.startDate) + (item.endDate && item.endDate !== item.startDate ? '\u00a0~ ' + dateText(item.endDate) : '') : ({ recurring: '정기 행사', directory: '행사 모음' }[item.kind] || '일정 미발표');
		const schedule = group === 'events' ? eventSchedule : group === 'certificates' ? (round && !round.applyStart ? `접수 시작일 미발표${round.name ? ' ' + round.name : ''} / 접수 마감 ${dateText(round.applyEnd)}` : round ? `${round.applyStart <= today ? '접수 중' : '다음 접수'}${round.name ? ' ' + round.name : ''} ${dateText(round.applyStart)}${round.applyEnd && round.applyEnd !== round.applyStart ? '\u00a0~\u00a0' + dateText(round.applyEnd) : ''}` : '다음 일정 미발표') : '';
		const exam = group === 'certificates' && round?.examDate ? `시험 ${dateText(round.examDate)}${round.examEnd && round.examEnd !== round.examDate ? '\u00a0~\u00a0' + dateText(round.examEnd) : ''}` : '';
		const condition = ({ benefits: [item.target], events: [schedule, item.place, item.applyBy && (item.applyBy < today ? '신청 마감 지남' : '신청 마감 ' + dateText(item.applyBy))], learning: [item.field, item.language, item.level], certificates: [item.kind, item.target, item.validity] }[group]).filter(Boolean).map((value, index, values) => index < values.length - 1 ? value.replace(/\.$/, '') : value).join('\u00a0/ ') || '공식 페이지에서 확인';
		const conditionMobile = group === 'events' ? [item.place, item.applyBy && (item.applyBy < today ? '신청 마감 지남' : '신청 마감 ' + dateText(item.applyBy))].filter(Boolean).join('\u00a0/ ') : condition;
		const keywords = [names[group], ...Object.entries(item).filter(([key, value]) => key !== 'url' && typeof value === 'string').map(([, value]) => value), ...(item.tags || []), condition, schedule, exam].join(' ').replaceAll('\u00a0', ' ').normalize().toLowerCase();
		return { ...item, order, group, category: names[group], label: labels[group], condition, conditionMobile, schedule, exam, checked: dateText(item.checkedAt), free: item.cost === '무료', keywords, roundStart: round?.applyStart || '', roundOpen: !!round?.applyStart && round.applyStart <= today };
	}));
}

function parseSaved(raw) {
	try {
		const value = JSON.parse(raw);
		return Array.isArray(value) ? [...new Set(value.filter(item => typeof item === 'string'))] : [];
	} catch { return []; }
}
export function readSaved(storage) {
	try { return parseSaved(storage.getItem('dev-welfare-office-saved')); } catch { return []; }
}

export function toggleSaved(storage, url) {
	const saved = parseSaved(storage.getItem('dev-welfare-office-saved'));
	const next = saved.includes(url) ? saved.filter(item => item !== url) : [...saved, url];
	storage.setItem('dev-welfare-office-saved', JSON.stringify(next));
	return next;
}

export function select(rows, state) {
	const terms = (state.q || '').normalize().trim().toLowerCase().split(/\s+/).filter(Boolean);
	const filtered = rows.filter(row => (!state.free || row.free) && (!state.saved || (state.savedUrls || []).includes(row.url)) && terms.every(term => row.keywords.includes(term)) && (state.tab === 'all' || row.group === state.tab));
	if (state.tab === 'all') return filtered.sort((a, b) => a.order - b.order || groups.indexOf(a.group) - groups.indexOf(b.group));
	if (state.tab === 'events') return filtered.sort((a, b) => {
		const rank = item => item.kind === 'directory' ? 2 : item.kind === 'recurring' ? 1 : 0;
		return rank(a) - rank(b) || (a.startDate || '9999').localeCompare(b.startDate || '9999') || a.order - b.order;
	});
	if (state.tab === 'certificates') return filtered.sort((a, b) => Number(b.roundOpen) - Number(a.roundOpen) || (a.roundStart || '9999').localeCompare(b.roundStart || '9999') || a.order - b.order);
	return filtered;
}

export function parseState(search) {
	const params = new URLSearchParams(search);
	const tab = ['all', ...groups, 'news'].includes(params.get('tab')) ? params.get('tab') : 'all';
	const result = { tab, q: params.get('q') || '', free: params.get('free') === '1', saved: params.get('saved') === '1' };
	if (tab === 'news' && validDate(params.get('date'))) result.date = params.get('date');
	return result;
}

export function stateUrl(state) {
	const params = new URLSearchParams();
	if (state.tab && state.tab !== 'all') params.set('tab', state.tab);
	if (state.q) params.set('q', state.q);
	if (state.free) params.set('free', '1');
	if (state.saved) params.set('saved', '1');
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

const newsTerms = query => query.normalize().trim().toLowerCase().split(/\s+/).filter(Boolean);
const newsHeading = post => [post.date, dateText(post.date), new Date(post.date + 'T00:00:00').toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }), post.title, post.intro];
const newsItemText = item => [item.kind, item.title, item.body, item.who, item.action, ...item.sources.map(source => source.name)];
const matchesNews = (values, terms) => { const text = values.join(' ').normalize().toLowerCase(); return terms.every(term => text.includes(term)); };

export function selectNews(news, query) {
	const terms = newsTerms(query);
	return news.filter(post => matchesNews([...newsHeading(post), ...post.items.flatMap(newsItemText)], terms)).sort((a, b) => b.date.localeCompare(a.date));
}

export function selectNewsItems(post, query) {
	const terms = newsTerms(query);
	return post.items.filter(item => matchesNews([...newsHeading(post), ...newsItemText(item)], terms));
}

export function openNewsDate(posts, date) {
	return posts.some(post => post.date === date) ? date : posts[0]?.date;
}
