import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DATA } from '../data/resources.js';
import { prepare, select, validDate, safeUrl, validNews } from '../assets/catalog.js';

// 작은 분류 표는 화면 코드에서 가져오지 않고 따로 적어 대조한다.
const subTable = {
	benefits: ['국비 재직자', '국비 구직자', '무료 개발 도구', '오픈소스 참여', '계약과 임금', '그 밖의 지원'],
	events: ['컨퍼런스', '해커톤', '공모전'],
	learning: ['대학 강의', '학습 사이트', '체험형 학습', 'PDF와 전자책'],
	certificates: ['국가기술', '국가공인', '민간', '해외']
};

function checkData(data) {
	const titles = new Set();
	const urls = new Set();
	for (const group of Object.keys(subTable)) {
		assert.ok(Array.isArray(data[group]), group);
		for (const item of data[group]) {
			for (const key of ['title', 'provider', 'summary', 'cost', 'url', 'checkedAt']) assert.ok(typeof item[key] === 'string' && item[key].trim(), `${group}: ${item.title} ${key}`);
			for (const key of ({ benefits: ['target'], events: ['kind', 'place'], learning: ['field', 'language', 'level'], certificates: ['kind', 'target', 'validity'] })[group]) assert.ok(typeof item[key] === 'string' && item[key].trim(), `${item.title} ${key}`);
			assert.equal(typeof item.note, 'string', item.title);
			assert.ok(Array.isArray(item.tags), item.title);
			assert.ok(safeUrl(item.url), item.title);
			assert.ok(validDate(item.checkedAt), item.title);
			assert.ok(!titles.has(item.title), item.title);
			titles.add(item.title);
			// 관심 저장이 주소를 열쇠로 쓴다
			assert.ok(!urls.has(item.url), `${item.title} 주소 중복`);
			urls.add(item.url);
			assert.ok(Array.isArray(item.subs) && item.subs.length, `${item.title} subs`);
			for (const sub of item.subs) assert.ok(subTable[group].includes(sub), `${item.title} ${sub}`);
			assert.equal(new Set(item.subs).size, item.subs.length, item.title);
			const checkText = value => {
				if (typeof value === 'string') assert.doesNotMatch(value.replaceAll('AI·SW마에스트로', ''), /&(?:[a-z]+|#\d+|#x[0-9a-f]+);|®|�|[·ㆍ—–]/i, item.title);
				else if (Array.isArray(value)) value.forEach(checkText);
				else if (value && typeof value === 'object') Object.values(value).forEach(checkText);
			};
			// 이름과 기관은 공식 명칭이라 가운뎃점을 허용한다
			checkText({ ...item, title: item.title.replaceAll('·', ''), provider: item.provider.replaceAll('·', '') });
			for (const key of ['startDate', 'endDate', 'applyStart', 'applyBy']) if (item[key] != null) assert.ok(validDate(item[key]), `${item.title} ${key}`);
			if (item.startDate && item.endDate) assert.ok(item.startDate <= item.endDate, item.title);
			if (item.applyStart && item.applyBy) assert.ok(item.applyStart <= item.applyBy, item.title);
			if (group === 'certificates') {
				assert.ok(Array.isArray(item.rounds), item.title);
				for (const round of item.rounds) {
					assert.ok(typeof round.name === 'string' && round.name.trim());
					for (const key of ['applyStart', 'applyEnd', 'examDate', 'examEnd']) if (round[key] != null) assert.ok(validDate(round[key]), `${item.title} ${key}`);
					if (round.applyStart && round.applyEnd) assert.ok(round.applyStart <= round.applyEnd);
					if (round.examDate && round.examEnd) assert.ok(round.examDate <= round.examEnd);
				}
			}
		}
	}
}
test('자료의 필수 값과 주소, 날짜, 중복, 표기 오류를 확인한다', () => checkData(DATA));

test('평균임금 검색에서 2027년 공표를 2026년 자료보다 먼저 보여 준다', () => {
	const rows = prepare(DATA, '2027-01-02');
	const results = select(rows, { tab: 'benefits', sub: '계약과 임금', q: '평균임금' });
	const current = results.findIndex(row => row.title === '2027년 적용 SW기술자 평균임금');
	const previous = results.findIndex(row => row.title === '2026년 적용 SW기술자 평균임금');
	assert.ok(current >= 0 && previous > current);
	assert.match(results[current].summary, /2027년 1월 1일부터 12월 31일까지/);
	assert.equal(results[current].url, 'https://www.sw.or.kr/site/sw/ex/board/View.do?cbIdx=304&bcIdx=67342');
});

// 매일 자료를 고치는 자동화가 태그를 2개에서 4개까지만 받는다
test('태그는 자료마다 2개에서 4개다', () => {
	for (const item of Object.values(DATA).flat()) assert.ok(item.tags.length >= 2 && item.tags.length <= 4, item.title);
});
test('합성 자료의 날짜 오류를 잡는다', () => {
	const item = { title: '시험', provider: '기관', summary: '설명', cost: '무료', note: '안내', url: 'https://example.com', tags: [], checkedAt: '2026-12-22', subs: ['컨퍼런스'], kind: '정기', place: '온라인', startDate: '2026-12-24', endDate: '2026-12-23' };
	assert.throws(() => checkData({ benefits: [], events: [item], learning: [], certificates: [] }));
});
test('뉴스 형식과 안전한 출처 주소를 검사한다', () => {
	const news = JSON.parse(readFileSync(new URL('../data/news.json', import.meta.url)));
	assert.equal(new Set(news.map(post => post.date)).size, news.length);
	const post = { date: '2026-12-23', title: '뉴스', intro: '소개', items: [{ title: '소식', body: '본문', sources: [{ name: '출처', url: 'https://example.com' }] }] };
	assert.equal(validNews([post]), true);
	assert.equal(validNews([{ ...post, date: '2026-02-30' }]), false);
	assert.equal(validNews([{ ...post, items: [{ ...post.items[0], sources: [{ name: '출처', url: 'javascript:alert(1)' }] }] }]), false);
});


test('뉴스 선택 항목은 생략할 수 있지만 비어 있거나 문자열이 아니면 거부한다', () => {
	const item = { title: '소식', body: '본문', sources: [{ name: '출처', url: 'https://example.com' }] };
	const post = { date: '2026-12-23', title: '뉴스', intro: '소개', items: [item] };
	assert.equal(validNews([post]), true);
	for (const key of ['kind', 'who', 'action']) {
		for (const value of ['', '  ', null, 1, []]) assert.equal(validNews([{ ...post, items: [{ ...item, [key]: value }] }]), false, key);
		assert.equal(validNews([{ ...post, items: [{ ...item, [key]: '내용' }] }]), true, key);
	}
});

test('합성 자료의 작은 분류, 모집 날짜, 주소 중복 오류를 잡는다', () => {
	const item = { title: '시험', subs: ['그 밖의 지원'], provider: '기관', summary: '설명', target: '누구나', cost: '무료', note: '', url: 'https://example.com', tags: [], checkedAt: '2026-12-22' };
	const check = (...benefits) => () => checkData({ benefits, events: [], learning: [], certificates: [] });
	assert.doesNotThrow(check(item));
	for (const bad of [{ subs: undefined }, { subs: [] }, { subs: '그 밖의 지원' }, { subs: ['해커톤'] }, { applyStart: '2027-02-30' }, { applyStart: '2027-01-02', applyBy: '2027-01-01' }]) assert.throws(check({ ...item, ...bad }), JSON.stringify(bad));
	assert.throws(check(item, { ...item, title: '다른 제목' }));
	assert.doesNotThrow(check({ ...item, title: '청년SW·AI아카데미', provider: '가·나' }));
	for (const bad of [{ summary: '가·나' }, { title: '제목 \u2014 부제' }]) assert.throws(check({ ...item, ...bad }), JSON.stringify(bad));
});
