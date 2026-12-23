import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prepare, select, parseState, stateUrl, selectNews, selectNewsItems, openNewsDate, readSaved, toggleSaved } from '../assets/catalog.js';

const data = {
	benefits: [{ title: '지원 제도', provider: '기관', cost: '무료', tags: ['개발'] }],
	events: [
		{ title: '지난 행사', endDate: '2026-12-21', cost: '무료' },
		{ title: '오늘 행사', startDate: '2026-12-22', applyBy: '2026-12-21', kind: 'upcoming', cost: '무료' },
		{ title: '모음', kind: 'directory', cost: '일부 무료' },
		{ title: '정기', kind: 'recurring', cost: '무료' },
		{ title: '내일 행사', startDate: '2026-12-23', kind: 'upcoming', cost: '무료' }
	],
	learning: [{ title: '개발 학습', cost: '무료' }]
};
const rows = prepare(data, '2026-12-22');
test('지난 행사를 숨기고 마감 지난 오늘 행사는 유지한다', () => {
	assert.equal(rows.some(row => row.title === '지난 행사'), false);
	assert.match(rows.find(row => row.title === '오늘 행사').condition, /신청 마감 지남/);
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
	assert.deepEqual(parseState('?tab=bad&free=2&q=검색'), { tab: 'all', q: '검색', free: false, saved: false });
	assert.deepEqual(parseState(stateUrl({ tab: 'events', q: '한글 검색', free: true })), { tab: 'events', q: '한글 검색', free: true, saved: false });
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
	assert.match(result[0].schedule, /접수 중/);
	assert.match(result[1].schedule, /다음 접수/);
	assert.equal(result[2].schedule, '다음 일정 미발표');
});

test('뉴스 주소의 날짜를 보존하고 잘못된 날짜는 무시한다', () => {
	assert.equal(parseState('?tab=news&date=2026-12-23').date, '2026-12-23');
	assert.equal(parseState('?tab=news&date=2026-02-30').date, undefined);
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
});

test('자격증 회차 이름과 시험 기간을 선택한 접수 일정과 함께 표시한다', () => {
	const [row] = prepare({ certificates: [{ title: '자격증', rounds: [
		{ name: '1회 필기', applyStart: '2027-01-18', applyEnd: '2027-01-21', examDate: '2027-02-12', examEnd: '2027-03-02' }
	] }] }, '2026-12-22');
	assert.equal(row.schedule, '다음 접수 1회 필기 2027.01.18\u00a0~\u00a02027.01.21');
	assert.ok(row.keywords.includes('2027.02.12 ~ 2027.03.02'));
	assert.equal(row.exam, '시험 2027.02.12\u00a0~\u00a02027.03.02');
	const [single] = prepare({ certificates: [{ rounds: [{ name: '1회', applyStart: '2027-01-18', examDate: '2027-02-12', examEnd: '2027-02-12' }] }] }, '2026-12-22');
	assert.equal(single.exam, '시험 2027.02.12');
});

test('행사 모바일 조건에는 접힌 화면에 보이는 날짜를 반복하지 않는다', () => {
	const [row] = prepare({ events: [{ startDate: '2027-01-01', place: '서울', applyBy: '2026-12-31' }] }, '2026-12-22');
	assert.match(row.condition, /2027\.01\.01/);
	assert.equal(row.conditionMobile, '서울\u00a0/ 신청 마감 2026.12.31');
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
	const state = { tab: 'benefits', q: '개발', free: true, saved: true };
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
