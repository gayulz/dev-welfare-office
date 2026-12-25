import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prepare, datePill, select, countRows, countNews, parseState, stateUrl, selectNews, selectNewsItems, openNewsDate, readSaved, toggleSaved, mergeSaved, freshUrls, costParts, costView, subLabels } from '../assets/catalog.js';

const data = {
	benefits: [{ title: '지원 제도', provider: '기관', cost: '무료', tags: ['개발'] }],
	events: [
		{ title: '지난 행사', endDate: '2026-12-21', cost: '무료' },
		{ title: '오늘 행사', startDate: '2026-12-22', applyStart: '2026-12-20', applyBy: '2026-12-21', kind: 'upcoming', cost: '무료' },
		{ title: '모음', kind: 'directory', cost: '일부 무료' },
		{ title: '정기', kind: 'recurring', cost: '무료' },
		{ title: '내일 행사', startDate: '2026-12-23', kind: 'upcoming', cost: '무료' }
	],
	learning: [{ title: '개발 학습', cost: '무료' }]
};
const rows = prepare(data, '2026-12-22');
test('지난 행사를 숨기고 마감 지난 오늘 행사는 유지한다', () => {
	assert.equal(rows.some(row => row.title === '지난 행사'), false);
	const row = rows.find(row => row.title === '오늘 행사');
	assert.match(row.condition, /접수 마감 지남/);
	assert.deepEqual([row.applyStart, row.applyEnd, row.daysLeft, row.phase], ['', '', null, '']);
});
test('컨퍼런스는 날짜, 정기 행사, 모음 순서다', () => {
	assert.deepEqual(select(rows, { tab: 'events', q: '', free: false }).map(row => row.title), ['오늘 행사', '내일 행사', '정기', '모음']);
});
test('전체는 분류를 번갈아 배치한다', () => {
	assert.deepEqual(select(rows, { tab: 'all', q: '', free: false }).slice(0, 3).map(row => row.group), ['benefits', 'events', 'learning']);
});
test('검색어와 무료 조건을 함께 적용한다', () => {
	assert.deepEqual(select(rows, { tab: 'all', q: '기관 개발', free: true }).map(row => row.title), ['지원 제도']);
	assert.equal(select(rows, { tab: 'events', q: '모음', free: true }).length, 0);
});
test('주소 상태를 해석하고 잘못된 값은 기본값으로 처리한다', () => {
	assert.equal(stateUrl({ tab: 'all', q: '', free: false }), './');
	assert.deepEqual(parseState('?tab=bad&free=2&q=검색'), { tab: 'all', q: '검색', free: false, saved: false, due: false });
	assert.deepEqual(parseState(stateUrl({ tab: 'events', q: '한글 검색', free: true })), { tab: 'events', q: '한글 검색', free: true, saved: false, due: false });
});

test('지원 종료 일정의 화면, 분류, 정렬은 뉴스 탭에서만 주소에 남기고 잘못된 값은 버린다', () => {
	const params = search => Object.fromEntries(new URLSearchParams(search.replace(/^[^?]*/, '')));
	const written = stateUrl(parseState('?tab=news&view=support&q=스프링&kind=프레임워크&sort=name&date=2026-12-23'));
	// 일정 화면에서는 소식 날짜를 남기지 않는다
	assert.deepEqual(params(written), { tab: 'news', q: '스프링', view: 'support', kind: '프레임워크', sort: 'name' });
	for (const search of ['?tab=news&view=list&kind=게임&sort=size', '?tab=events&view=support&kind=DB&sort=name']) {
		const { view, kind, sort } = parseState(search);
		assert.deepEqual([view, kind, sort], [undefined, undefined, undefined], search);
	}
	// 소식 화면에서는 분류와 정렬 없이 날짜만 남긴다
	assert.deepEqual(params(stateUrl({ tab: 'news', q: '', kind: 'DB', sort: 'name', date: '2026-12-23' })), { tab: 'news', date: '2026-12-23' });
});

test('자격증은 접수 중, 다음 접수, 일정 없음 순서다', () => {
	const rows = prepare({ certificates: [
		{ title: '미발표', rounds: [] },
		{ title: '나중', rounds: [{ applyStart: '2027-01-01', applyEnd: '2027-01-03' }] },
		{ title: '접수', rounds: [{ applyStart: '2026-12-20', applyEnd: '2026-12-22' }] },
		{ title: '지난 일정', rounds: [{ applyStart: '2026-12-01', applyEnd: '2026-12-21' }] }
	] }, '2026-12-22');
	const result = select(rows, { tab: 'certificates', q: '', free: false });
	assert.deepEqual(result.map(row => row.title), ['접수', '나중', '미발표', '지난 일정']);
	// 접수 마지막 날이 오늘인 회차
	assert.match(result[0].schedule, /오늘 접수 마감/);
	assert.match(result[1].schedule, /다음 접수/);
	assert.equal(result[2].schedule, '다음 일정 미발표');
});

test('뉴스 주소의 날짜를 보존하고 잘못된 날짜는 무시한다', () => {
	assert.equal(parseState('?tab=news&date=2026-12-23').date, '2026-12-23');
	assert.equal(parseState('?tab=news&date=2026-02-30').date, undefined);
});


test('소식 단추의 숫자는 검색 중이면 전체에서 맞는 소식 수, 아니면 지금 열린 글의 소식 수다', () => {
	const post = (date, ...titles) => ({ date, title: '소식', intro: '', items: titles.map(title => ({ title, body: '', sources: [] })) });
	const posts = [post('2026-12-23', 'Java', 'Go', 'Rust'), post('2026-12-24', 'Java', 'Kotlin')];
	assert.equal(countNews(posts, { q: '' }), 2);
	assert.equal(countNews(posts, { q: ' ', date: '2026-12-23' }), 3);
	// 없는 날짜면 최신 글이 열린다
	assert.equal(countNews(posts, { q: '', date: '2026-01-01' }), 2);
	assert.equal(countNews(posts, { q: 'java', date: '2026-12-23' }), 2);
});

test('뉴스는 검색어를 모두 포함한 글만 최신순으로 보인다', () => {
	const posts = [{ date: '2026-12-22', title: '개발 소식', intro: '무료 도구', items: [] }, { date: '2026-12-24', title: '개발 뉴스', intro: '무료 행사', items: [] }, { date: '2026-12-23', title: '유료 뉴스', intro: '개발', items: [] }];
	assert.deepEqual(selectNews(posts, '개발 무료').map(post => post.date), ['2026-12-24', '2026-12-22']);
	// 화면에 보이는 점 표기 날짜로도 찾는다
	assert.deepEqual(selectNews(posts, '2026.12.24').map(post => post.date), ['2026-12-24']);
});

test('접수 시작일이 없으면 시작 여부를 추측하지 않는다', () => {
	const [row] = prepare({ certificates: [{ title: '일정', rounds: [{ applyStart: null, applyEnd: '2026-12-30' }] }] }, '2026-12-22');
	assert.match(row.schedule, /접수 시작일 미발표/);
	assert.deepEqual([row.applyStart, row.applyEnd, row.daysLeft, row.phase], ['', '2026-12-30', 8, '']);
});

test('자격증 회차 이름과 시험 기간을 선택한 접수 일정과 함께 표시한다', () => {
	const [row] = prepare({ certificates: [{ title: '자격증', rounds: [
		{ name: '지난 회차', applyStart: '2026-12-01', applyEnd: '2026-12-10', examDate: '2026-12-29' },
		{ name: '1회 필기', applyStart: '2027-01-18', applyEnd: '2027-01-21', examDate: '2027-02-12', examEnd: '2027-03-02' }
	] }] }, '2026-12-22');
	assert.equal(row.schedule, '다음 접수 1회 필기 2027.01.18\u00a0~\u00a02027.01.21');
	assert.ok(row.keywords.includes('2027.02.12 ~ 2027.03.02'));
	assert.equal(row.exam, '시험 2027.02.12\u00a0~\u00a02027.03.02');
	assert.deepEqual([row.applyStart, row.applyEnd, row.daysLeft, row.phase], ['2027-01-18', '2027-01-21', 30, '접수 전']);
	assert.deepEqual([row.examDate, row.examEnd], ['2027-02-12', '2027-03-02']);
	const [single] = prepare({ certificates: [{ rounds: [{ name: '1회', applyStart: '2027-01-18', examDate: '2027-02-12', examEnd: '2027-02-12' }] }] }, '2026-12-22');
	assert.equal(single.exam, '시험 2027.02.12');
});

test('행사 모바일 조건에는 접힌 화면에 보이는 날짜를 반복하지 않는다', () => {
	const [row] = prepare({ events: [{ startDate: '2027-01-01', place: '서울', applyBy: '2026-12-31' }] }, '2026-12-22');
	assert.match(row.condition, /2027\.01\.01/);
	assert.equal(row.conditionMobile, '서울\u00a0/ 접수 마감 2026.12.31');
});

test('뉴스 날짜가 목록에 없으면 최신 글을 선택한다', () => {
	const posts = [{ date: '2026-12-24' }, { date: '2026-12-23' }];
	assert.equal(openNewsDate(posts, '2026-12-23'), '2026-12-23');
	assert.equal(openNewsDate(posts, '2026-12-01'), '2026-12-24');
	assert.equal(openNewsDate([], '2026-12-01'), undefined);
});


test('관심 저장값을 해석하고 쓰기 직전에 다시 읽는다', () => {
	let value = '{';
	const storage = { getItem: () => value, setItem: (key, next) => { value = next; } };
	assert.deepEqual(readSaved(storage), []);
	value = '{}'; assert.deepEqual(readSaved(storage), []);
	value = '["a","a","b",3]'; assert.deepEqual(readSaved(storage), ['a', 'b']);
	assert.deepEqual(toggleSaved(storage, 'c'), ['a', 'b', 'c']);
	storage.setItem = () => { throw Error('저장 실패'); };
	assert.throws(() => toggleSaved(storage, 'a'));
	assert.throws(() => toggleSaved({ getItem() { throw Error('읽기 실패'); }, setItem() { assert.fail('읽기 실패 후 덮어씀'); } }, 'a'));
});

test('관심 조건을 검색, 무료, 탭과 결합하고 주소에서 복원한다', () => {
	const items = prepare({ benefits: [{ title: '개발 지원', cost: '무료', url: 'a' }, { title: '개발 유료', cost: '유료', url: 'b' }], learning: [{ title: '개발 학습', cost: '무료', url: 'c' }] });
	const state = { tab: 'benefits', q: '개발', free: true, saved: true, due: false };
	assert.deepEqual(parseState(stateUrl(state)), state);
	assert.deepEqual(select(items, { ...state, savedUrls: ['a', 'b', 'c'] }).map(item => item.url), ['a']);
});


test('뉴스 검색은 선택 필드와 글 정보를 함께 찾되 해당 소식만 돌려준다', () => {
	const post = { date: '2026-12-23', title: '오늘의 뉴스', intro: '업데이트', items: [
		{ kind: '보안', title: '첫 소식', body: '본문', who: '서버 운영자', action: '버전 확인', sources: [{ name: '공식 출처', url: 'https://example.com' }] },
		{ title: '지난 형식', body: '다른 내용', sources: [{ name: '다른 출처', url: 'https://example.org' }] }
	] };
	for (const query of ['보안', '서버 운영자', '버전 확인', '오늘의 버전', '2026.12.23 버전', '2026년 12월 23일 버전', '공식 출처']) {
		assert.deepEqual(selectNews([post], query), [post], query);
		assert.deepEqual(selectNewsItems(post, query), [post.items[0]], query);
	}
	assert.deepEqual(selectNewsItems(post, '다른 내용'), [post.items[1]]);
	assert.deepEqual(selectNewsItems(post, '첫 다른'), []);
	assert.deepEqual(selectNews([post], '첫 다른'), [post]);
	assert.equal(selectNewsItems(post, 'https').length, 0);
});

// 작은 분류 표는 화면 코드에서 가져오지 않고 따로 적어 대조한다.
const subTable = {
	benefits: ['국비 재직자', '국비 구직자', '무료 개발 도구', '오픈소스 참여', '계약과 임금', '그 밖의 지원'],
	events: ['컨퍼런스', '해커톤', '공모전'],
	learning: ['대학 강의', '학습 사이트', '체험형 학습', 'PDF와 전자책'],
	certificates: ['국가기술', '국가공인', '민간', '해외']
};
const subData = {
	benefits: [{ title: '카드', cost: '유료', url: 'a', subs: ['국비 재직자', '국비 구직자'] }, { title: '상담', cost: '무료', url: 'b', subs: ['그 밖의 지원'] }],
	events: [{ title: '모임', cost: '무료', subs: ['컨퍼런스'] }, { title: '대회', cost: '참가비 안내 없음', subs: ['해커톤'] }],
	learning: [{ title: '강의', cost: '무료', subs: ['대학 강의'] }]
};
const subRows = prepare(subData, '2026-12-23');

test('탭마다 작은 분류가 표의 순서대로 나오고 주소에서 복원된다', () => {
	for (const [tab, names] of Object.entries(subTable)) {
		assert.deepEqual(countRows([], { tab, q: '' }).subs.map(sub => sub.name), names);
		for (const sub of names) {
			const state = { tab, sub, q: '', free: false, saved: false, due: false };
			assert.deepEqual(parseState(stateUrl(state)), state);
		}
	}
	for (const tab of ['all', 'news']) assert.deepEqual(countRows(subRows, { tab, q: '' }).subs, []);
});

test('탭에 없는 sub는 버린다', () => {
	for (const search of ['?tab=events&sub=민간', '?tab=all&sub=해커톤', '?tab=news&sub=해커톤', '?sub=해커톤', '?tab=benefits&sub=']) assert.equal('sub' in parseState(search), false, search);
	assert.equal(stateUrl({ tab: 'learning', sub: '해커톤' }), '?tab=learning');
	assert.equal(stateUrl({ tab: 'all', sub: '해커톤' }), './');
});

test('작은 분류를 골라도 탭 숫자는 그대로이고 한 자료는 두 작은 분류에 다 나온다', () => {
	const counted = countRows(subRows, { tab: 'benefits', sub: '국비 재직자', q: '' });
	assert.deepEqual(counted.tabs, { all: 5, benefits: 2, events: 2, learning: 1, certificates: 0 });
	assert.deepEqual(counted.subs.map(sub => sub.count), [1, 1, 0, 0, 0, 1]);
	assert.deepEqual(counted, countRows(subRows, { tab: 'benefits', q: '' }));
	for (const sub of ['국비 재직자', '국비 구직자']) assert.deepEqual(select(subRows, { tab: 'benefits', sub, q: '' }).map(row => row.title), ['카드']);
});

test('작은 분류 숫자는 검색어, 무료만, 관심만을 따른다', () => {
	const counts = state => countRows(subRows, { tab: 'benefits', sub: '국비 재직자', q: '', ...state }).subs.map(sub => sub.count);
	assert.deepEqual(counts({ q: '상담' }), [0, 0, 0, 0, 0, 1]);
	assert.deepEqual(counts({ free: true }), [0, 0, 0, 0, 0, 1]);
	assert.deepEqual(counts({ saved: true, savedUrls: ['a'] }), [1, 1, 0, 0, 0, 0]);
});

test('행사는 첫 작은 분류를 분류로 보이고 작은 분류 이름으로 찾는다', () => {
	const row = title => subRows.find(item => item.title === title);
	assert.equal(row('대회').category, '해커톤');
	assert.equal(row('상담').category, '복지 지원');
	assert.equal(row('대회').free, false);
	assert.deepEqual(select(subRows, { tab: 'all', q: '해커톤' }).map(item => item.title), ['대회']);
	assert.deepEqual(select(subRows, { tab: 'all', q: '국비 재직자' }).map(item => item.title), ['카드']);
});

test('접수 마감 당일은 모두 보이고 다음 날에는 해커톤과 공모전만 숨긴다', () => {
	const events = ['해커톤', '공모전', '컨퍼런스'].map(sub => ({ title: sub, subs: [sub], startDate: '2027-01-09', applyBy: '2027-01-04' }));
	const rows = today => prepare({ events }, today);
	assert.deepEqual(rows('2027-01-04').map(row => row.title), ['해커톤', '공모전', '컨퍼런스']);
	// 대회는 마감이 일정 자리에 나오므로 휴대폰 조건에서는 빠진다. 컨퍼런스는 그대로다.
	for (const row of rows('2027-01-04')) {
		const contest = row.title !== '컨퍼런스';
		for (const text of [row.condition, contest ? row.schedule : row.conditionMobile]) assert.match(text, /오늘 접수 마감/);
		if (contest) assert.doesNotMatch(row.conditionMobile, /접수 마감/);
	}
	assert.deepEqual(rows('2027-01-05').map(row => row.title), ['컨퍼런스']);
	assert.match(rows('2027-01-05')[0].condition, /접수 마감 지남/);
	// 접수 마감이 없으면 끝난 날로 숨긴다
	const open = [{ subs: ['해커톤'], startDate: '2027-01-09', applyBy: null }];
	assert.equal(prepare({ events: open }, '2027-01-09').length, 1);
	assert.equal(prepare({ events: open }, '2027-01-10').length, 0);
});

test('복지 지원은 모집 전, 모집 중, 마지막 날, 마감 뒤를 구분하고 날짜가 없으면 비운다', () => {
	const text = (today, item = { applyStart: '2027-01-10', applyBy: '2027-01-20' }) => prepare({ benefits: [item] }, today)[0].schedule;
	assert.equal(text('2027-01-09'), '다음 모집 2027.01.10\u00a0~\u00a02027.01.20');
	assert.equal(text('2027-01-10'), '모집 중\u00a0~\u00a02027.01.20');
	assert.equal(text('2027-01-20'), '오늘 모집 마감');
	assert.equal(text('2027-01-21'), '이번 모집 마감');
	assert.equal(text('2027-01-09', {}), '');
	assert.equal(text('2027-01-09', { applyStart: null, applyBy: '2027-01-20' }), '모집 중\u00a0~\u00a02027.01.20');
	assert.equal(text('2027-01-09', { applyStart: '2027-01-10' }), '다음 모집 2027.01.10');
	assert.equal(text('2027-01-10', { applyStart: '2027-01-10' }), '모집 중');
});

test('자격증 접수의 마지막 날에는 접수 중 대신 오늘 접수 마감이라고 쓴다', () => {
	const text = (today, applyStart = '2027-01-18') => prepare({ certificates: [{ rounds: [{ name: '1회', applyStart, applyEnd: '2027-01-21' }] }] }, today)[0].schedule;
	assert.equal(text('2027-01-20'), '접수 중 1회 2027.01.18\u00a0~\u00a02027.01.21');
	assert.equal(text('2027-01-21'), '오늘 접수 마감 1회 2027.01.18\u00a0~\u00a02027.01.21');
	assert.equal(text('2027-01-21', null), '접수 시작일 미발표 1회 / 오늘 접수 마감');
});

test('대회는 접수 마감일, 컨퍼런스는 시작일로 줄 세우고 정기 대회는 뒤에 둔다', () => {
	const events = [
		{ title: '정기 대회', subs: ['해커톤'], kind: 'recurring', applyBy: '2026-12-24' },
		{ title: '컨퍼런스', subs: ['컨퍼런스'], startDate: '2027-01-20', applyBy: '2026-12-24' },
		{ title: '본선이 늦은 해커톤', subs: ['해커톤'], startDate: '2027-02-08', applyBy: '2027-01-05' },
		{ title: '마감 없는 공모전', subs: ['공모전'], startDate: '2027-01-10' },
		{ title: '마감만 있는 공모전', subs: ['공모전'], applyBy: '2027-01-15' }
	];
	const sorted = select(prepare({ events }, '2026-12-23'), { tab: 'events', q: '' });
	assert.deepEqual(sorted.map(row => row.title), ['본선이 늦은 해커톤', '마감 없는 공모전', '마감만 있는 공모전', '컨퍼런스', '정기 대회']);
});

test('접수 마감이 있는 대회는 일정에 마감을 쓰고 진행 기간은 조건으로 옮긴다', () => {
	const view = item => {
		const [row] = prepare({ events: [{ place: '온라인', ...item }] }, '2026-12-23');
		return [row.schedule, row.condition, row.conditionMobile];
	};
	const hackathon = { subs: ['해커톤'], applyBy: '2027-01-04' };
	assert.deepEqual(view({ ...hackathon, startDate: '2026-12-02', endDate: '2027-01-29' }), ['접수 마감 2027.01.04', '접수 마감 2027.01.04\u00a0/ 진행 2026.12.02\u00a0~ 2027.01.29\u00a0/ 온라인', '진행 2026.12.02\u00a0~ 2027.01.29\u00a0/ 온라인']);
	assert.deepEqual(view(hackathon), ['접수 마감 2027.01.04', '접수 마감 2027.01.04\u00a0/ 온라인', '온라인']);
	// 접수 마감이 없는 대회
	assert.deepEqual(view({ subs: ['해커톤'], startDate: '2027-01-29' }), ['2027.01.29', '2027.01.29\u00a0/ 온라인', '온라인']);
	assert.deepEqual(view({ subs: ['공모전'], kind: 'recurring' }), ['정기 대회', '정기 대회\u00a0/ 온라인', '온라인']);
	assert.deepEqual(view({ subs: ['해커톤'], kind: 'directory' }), ['대회 모음', '대회 모음\u00a0/ 온라인', '온라인']);
	// 컨퍼런스는 바뀌지 않는다
	assert.deepEqual(view({ subs: ['컨퍼런스'], kind: 'recurring', applyBy: '2027-01-04' }), ['정기 행사', '정기 행사\u00a0/ 온라인\u00a0/ 접수 마감 2027.01.04', '온라인\u00a0/ 접수 마감 2027.01.04']);
});

test('날짜 캡슐은 접수 전에는 시작일까지, 접수 중에는 마감일까지 센다', () => {
	const today = '2027-02-01';
	const pill = (applyStart, applyBy) => datePill(prepare({ benefits: [{ applyStart, applyBy }] }, today)[0], today);
	assert.deepEqual(pill('2027-02-26', '2027-03-01'), { kind: 'before', text: '접수 D-25' });
	assert.deepEqual(pill(null, '2027-02-09'), { kind: 'due', text: '마감 D-8' });
	assert.deepEqual(pill(today, '2027-02-08'), { kind: 'urgent', text: '마감 D-7' });
	assert.deepEqual(pill('2027-01-20', today), { kind: 'urgent', text: '오늘 마감' });
	assert.deepEqual(pill(today), { kind: 'open', text: '접수 중' });
	assert.equal(pill(), null);
});

test('마감은 오늘부터 30일까지 고르고 같은 날 마감은 원래 탭 순서를 따른다', () => {
	const today = '2027-01-04';
	const items = prepare({
		benefits: [
			{ url: 'thirty', applyStart: today, applyBy: '2027-02-03', subs: ['국비 재직자'] },
			{ url: 'today', applyBy: today, subs: ['국비 구직자'] },
			{ url: 'thirty-one', applyBy: '2027-02-04' },
			{ url: 'always' }
		],
		events: [
			{ url: 'later-event', startDate: '2027-01-10', applyBy: '2027-01-05' },
			{ url: 'earlier-event', startDate: '2027-01-09', applyBy: '2027-01-05' }
		]
	}, today);
	assert.equal(items[0].phase, '접수 중');
	assert.equal(items[1].daysLeft, 0);
	assert.equal(items[4].phase, '');
	assert.deepEqual(select(items, { tab: 'all', due: true }).map(row => row.url), ['today', 'later-event', 'earlier-event', 'thirty']);
	assert.deepEqual(select(items, { tab: 'events', due: true }).map(row => row.url), ['earlier-event', 'later-event']);
	const state = { tab: 'benefits', due: true, fresh: true, freshUrls: ['today', 'later-event', 'thirty-one'] };
	assert.deepEqual(select(items, state).map(row => row.url), ['today']);
	const { tabs, subs, total } = countRows(items, state);
	assert.deepEqual(tabs, { all: 2, benefits: 1, events: 1, learning: 0, certificates: 0 });
	assert.deepEqual(subs.map(sub => sub.count), [0, 1, 0, 0, 0, 0]);
	assert.equal(total, 1);
});

test('학습 필터는 언어 안내와 난이도 범위를 읽고 작은 분류 숫자에만 반영한다', () => {
	const items = prepare({ learning: [
		{ title: '번역 강의', language: '영어, 한국어 번역 페이지 있음', level: '초급부터 고급', subs: ['대학 강의'] },
		{ title: '입문 사이트', language: '한국어 안내', level: '초급', subs: ['학습 사이트'] },
		{ title: '여러 과정', language: '과정마다 다름', level: '모두', subs: ['학습 사이트'] },
		{ title: '영어 실습', language: '영어', level: '중급부터 고급', subs: ['체험형 학습'] },
		{ title: '새 난이도', language: '한국어', level: '전문가부터 중급', subs: ['학습 사이트'] }
	] }, '2027-01-04');
	const titles = state => select(items, { tab: 'learning', ...state }).map(row => row.title);
	assert.deepEqual(titles({ lang: '한국어', level: '입문' }), ['번역 강의', '입문 사이트', '여러 과정']);
	assert.deepEqual(titles({ lang: '영어', level: '입문' }), ['번역 강의', '여러 과정']);
	for (const level of ['중급', '고급']) assert.deepEqual(titles({ lang: '영어', level }), ['번역 강의', '여러 과정', '영어 실습']);
	assert.ok(titles({ lang: '한국어' }).includes('새 난이도'));
	assert.equal(titles({ tab: 'all', lang: '영어', level: '입문' }).length, items.length);
	const { tabs, subs, total } = countRows(items, { tab: 'learning', lang: '한국어', level: '입문', sub: '대학 강의' });
	assert.equal(tabs.learning, items.length);
	assert.deepEqual(subs.map(sub => sub.count), [1, 2, 0, 0]);
	assert.equal(total, 3);
});

test('학습 탭의 주소에만 언어와 난이도를 쓰고 마감 조건은 자료 탭에서 복원한다', () => {
	const state = { tab: 'learning', q: '', free: false, saved: false, due: true, lang: '한국어', level: '중급' };
	const url = stateUrl(state);
	assert.equal(stateUrl({ ...state, fresh: true, freshUrls: ['a'] }), url);
	assert.deepEqual(parseState(url), state);
	assert.equal(stateUrl({ tab: 'learning', lang: '독일어', level: '초급' }), '?tab=learning');
	assert.equal(stateUrl({ ...state, tab: 'events' }), '?tab=events&due=1');
	assert.equal(stateUrl({ ...state, tab: 'news' }), '?tab=news');
	assert.deepEqual(parseState('?tab=events&lang=한국어&level=중급&due=1&fresh=1'), { tab: 'events', q: '', free: false, saved: false, due: true });
	assert.equal(parseState('?tab=news&due=1').due, false);
	assert.equal(parseState('?due=2').due, false);
	assert.equal(parseState('?tab=learning&lang=독일어&level=초급').lang, undefined);
	assert.equal(parseState('?tab=learning&lang=독일어&level=초급').level, undefined);
});

function memoryStorage(initial = {}) {
	const values = new Map(Object.entries(initial));
	return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
}

test('처음 보는 주소와 제목만 새 자료로 표시하고 같은 날에는 표시를 유지한다', () => {
	const storage = memoryStorage();
	const first = [{ url: 'old-a', title: '주소 수정' }, { url: 'b', title: '제목 수정 전' }, { url: 'return', title: '복귀' }];
	const second = [{ url: 'new-a', title: '주소 수정' }, { url: 'b', title: '제목 수정 뒤' }, { url: 'new', title: '새 자료' }];
	assert.deepEqual(freshUrls(storage, first, '2026-12-22'), []);
	assert.ok(storage.getItem('dev-welfare-office-seen'));
	assert.deepEqual(freshUrls(storage, second, '2026-12-23'), ['new']);
	assert.deepEqual(freshUrls(storage, second, '2026-12-23'), ['new']);
	const later = [...second, { url: 'later', title: '당일 추가' }];
	assert.deepEqual(freshUrls(storage, later, '2026-12-23'), ['new', 'later']);
	assert.deepEqual(freshUrls(storage, [...later, first[2]], '2026-12-24'), []);
});

test('깨진 방문 기록은 다시 저장하고 저장이 막히면 새 자료를 표시하지 않는다', () => {
	const first = [{ url: 'old', title: '기존' }];
	const added = [...first, { url: 'new', title: '추가' }];
	for (const raw of ['{', '{}', '{"date":"2026-12-22","urls":[],"titles":[3],"fresh":[]}']) {
		const storage = memoryStorage({ 'dev-welfare-office-seen': raw });
		assert.deepEqual(freshUrls(storage, first, '2026-12-22'), []);
		assert.deepEqual(freshUrls(storage, added, '2026-12-23'), ['new']);
	}
	const storage = memoryStorage();
	freshUrls(storage, first, '2026-12-22');
	storage.setItem = () => { throw Error('쓰기 실패'); };
	assert.deepEqual(freshUrls(storage, added, '2026-12-23'), []);
	storage.getItem = () => { throw Error('읽기 실패'); };
	assert.deepEqual(freshUrls(storage, added, '2026-12-23'), []);
});

test('받은 관심은 저장된 순서를 지키고 새 주소만 뒤에 붙인다', () => {
	const storage = memoryStorage({ 'dev-welfare-office-saved': '["b","a"]' });
	assert.deepEqual(mergeSaved(storage, ['a', 'c', 'd', 'c']), ['b', 'a', 'c', 'd']);
	assert.deepEqual(readSaved(storage), ['b', 'a', 'c', 'd']);
	assert.throws(() => mergeSaved({ getItem() { throw Error('읽기 실패'); }, setItem() { assert.fail('읽기 실패 후 덮어씀'); } }, ['x']), /읽기 실패/);
});

test('비용 글은 괄호 속 쉼표에서 나누지 않고 금액과 괄호 설명으로 나눈다', () => {
	assert.deepEqual(costParts('1급 45,000원, 2급 35,000원, 3급 30,000원(자격증 발급료 2,000원 별도)'), { prices: ['1급 45,000원', '2급 35,000원', '3급 30,000원'], note: '(자격증 발급료 2,000원 별도)' });
	assert.deepEqual(costParts('1급 68,000원, 2급 38,000원(부가가치세 포함, 결제대행수수료 1,000원 별도)'), { prices: ['1급 68,000원', '2급 38,000원'], note: '(부가가치세 포함, 결제대행수수료 1,000원 별도)' });
	assert.deepEqual(costParts('무료'), { prices: ['무료'], note: '' });
	assert.deepEqual(costParts('필기 19,400원, 실기 22,600원'), { prices: ['필기 19,400원', '실기 22,600원'], note: '' });
	assert.deepEqual(costParts(''), { prices: [], note: '' });
	assert.deepEqual(costParts(), { prices: [], note: '' });
});

test('카드는 괄호 설명과 무료 학습의 무료를 상세 줄로 옮기고 표는 칸에 그대로 둔다', () => {
	const view = (group, cost, card) => costView(prepare({ [group]: [{ cost }] }, '2026-12-22')[0], card);
	const fee = '1급 9,000원, 2급 8,000원(발급료 별도)';
	assert.deepEqual(view('certificates', fee, true), { prices: ['1급 9,000원', '2급 8,000원'], note: '', plain: false, line: ['비용 안내', '발급료 별도'] });
	assert.deepEqual(view('certificates', fee, false), { prices: ['1급 9,000원', '2급 8,000원'], note: '(발급료 별도)', plain: false, line: null });
	assert.deepEqual(view('learning', '무료', true), { prices: [], note: '', plain: true, line: ['비용', '무료'] });
	assert.deepEqual(view('learning', '무료', false), { prices: ['무료'], note: '', plain: true, line: null });
	// 일부 무료와 다른 분류의 무료는 캡슐로 남는다
	for (const [group, cost] of [['learning', '일부 무료'], ['events', '무료'], ['benefits', '무료']]) assert.deepEqual(view(group, cost, true), { prices: [cost], note: '', plain: false, line: null }, group + cost);
});

test('날짜 줄에 마감을 쓰는 행사는 카드 조건에서 마감을 빼고 행사 날짜를 남긴다', () => {
	const [conference, contest, closed] = prepare({ events: [
		{ subs: ['컨퍼런스'], startDate: '2027-01-14', applyBy: '2027-01-13', place: '온라인' },
		{ subs: ['해커톤'], startDate: '2027-01-09', applyBy: '2026-12-22', place: '서울' },
		{ subs: ['컨퍼런스'], startDate: '2027-02-01', applyBy: '2026-12-21', place: '부산' }
	] }, '2026-12-22');
	assert.deepEqual([conference.cardCondition, conference.cardConditionMobile], ['2027.01.14\u00a0/ 온라인', '행사 2027.01.14\u00a0/ 온라인']);
	assert.deepEqual([contest.cardCondition, contest.cardConditionMobile], ['진행 2027.01.09\u00a0/ 서울', '진행 2027.01.09\u00a0/ 서울']);
	// 마감이 지나 날짜 줄에 마감을 쓰지 않는 행사는 조건을 그대로 둔다.
	assert.deepEqual([closed.cardCondition, closed.cardConditionMobile], [closed.condition, closed.conditionMobile]);
});

test('자격증에 남은 접수 일정이 더 있으면 시험 글에 알리고 검색어에는 넣지 않는다', () => {
	const exam = rounds => prepare({ certificates: [{ title: '자격증', rounds }] }, '2027-01-01')[0];
	const round = (applyStart, examDate) => ({ applyStart, applyEnd: applyStart, examDate });
	const many = exam([round('2027-02-01', '2027-03-01'), round('2027-04-01'), round('2027-05-01')]);
	assert.equal(many.exam, '시험 2027.03.01, 다른 접수 일정 2건은 공식 링크에서 확인하세요');
	assert.doesNotMatch(many.keywords, /다른 접수|공식 링크/);
	assert.equal(exam([round('2027-02-01'), round('2027-04-01')]).exam, '다른 접수 일정 1건은 공식 링크에서 확인하세요');
	// 지난 회차는 세지 않는다
	assert.equal(exam([round('2026-12-01'), round('2027-04-01')]).exam, '');
});

test('검색어가 제목과 똑같은 자료를 맨 앞에 두고 마감순일 때는 마감순을 지킨다', () => {
	const event = (title, day) => ({ title, summary: '.NET Conf', subs: ['컨퍼런스'], startDate: `2027-01-1${day}`, applyStart: '2027-01-01', applyBy: `2027-01-0${day}` });
	const items = prepare({ events: [event('UnoConf', 1), event('.NET  Conf', 3), event('.NET Conf 뒤풀이', 2)] }, '2027-01-01');
	const titles = state => select(items, { tab: 'events', q: ' .net CONF ', ...state }).map(row => row.title);
	assert.deepEqual(titles({}), ['.NET  Conf', 'UnoConf', '.NET Conf 뒤풀이']);
	assert.deepEqual(titles({ tab: 'all' }), ['.NET  Conf', 'UnoConf', '.NET Conf 뒤풀이']);
	assert.deepEqual(titles({ due: true }), ['UnoConf', '.NET Conf 뒤풀이', '.NET  Conf']);
});

test('이름을 바꾼 난이도, 마감, 작은 분류는 옛 이름과 새 이름으로 같은 자료를 찾는다', () => {
	const items = prepare({
		benefits: [{ title: '국비 과정', subs: ['국비 재직자'] }],
		events: [{ title: '마감 있는 행사', applyBy: '2027-01-04' }, { title: '마감 없는 행사', startDate: '2027-01-05' }],
		learning: [{ title: '옛 난이도 강의', level: '초급부터 중급' }, { title: '새 난이도 강의', level: '입문' }, { title: '중급 강의', level: '중급' }]
	}, '2027-01-01');
	const titles = q => select(items, { tab: 'all', q }).map(row => row.title).sort();
	for (const q of ['초급', '입문']) assert.deepEqual(titles(q), ['새 난이도 강의', '옛 난이도 강의'], q);
	for (const q of ['신청 마감', '접수 마감']) assert.deepEqual(titles(q), ['마감 있는 행사'], q);
	for (const [name, label] of Object.entries(subLabels)) {
		assert.deepEqual(titles(label), titles(name), label);
	}
	assert.deepEqual(titles('재직자 국비'), ['국비 과정']);
});

test('난이도 초급은 입문으로 보이고 글이 아닌 난이도 값은 그대로 둔다', () => {
	const items = prepare({ learning: [{ title: '글', field: '개발', level: '초급부터 중급' }, { title: '숫자', level: 3 }, { title: '없음' }] });
	assert.deepEqual(items.map(row => row.level), ['입문부터 중급', 3, undefined]);
	assert.equal(items[0].condition, '개발\u00a0/ 입문부터 중급');
	assert.deepEqual(select(items, { tab: 'learning', level: '입문' }).map(row => row.title), ['글']);
});
