import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SUPPORT } from '../data/support.js';
import { safeUrl, validDate } from '../assets/catalog.js';
import { supportStatus, supportDate, supportSchedule, selectSupport, shownVersion, versionLine } from '../assets/support-data.js';

const version = (name, end, precision = 'day', extra = {}) => ({ name, end, precision, ...extra });
const undated = (name, extra = {}) => ({ name, end: null, ...extra });
const product = (name, versions, extra = {}) => ({ name, kind: '언어', provider: '', aliases: [], checkedAt: '2026-12-24', versions, ...extra });
const schedule = (today, ...products) => supportSchedule({ products }, today);
const list = (products, state, today = '2026-12-25') => selectSupport(schedule(today, ...products).products, state);
const titles = (products, state) => list(products, state).map(item => item.name);

test('끝나는 날 당일까지는 지원 중이고 다음 날부터 지원 종료다', () => {
	const last = version('1', '2026-12-31');
	assert.equal(supportStatus(last, '2026-12-30'), '곧 종료');
	assert.equal(supportStatus(last, '2026-12-31'), '곧 종료');
	assert.equal(supportStatus(last, '2027-01-01'), '지원 종료');
	// 90일 남으면 곧 종료, 91일 남으면 지원 중이다
	assert.equal(supportStatus(last, '2026-10-02'), '곧 종료');
	assert.equal(supportStatus(last, '2026-10-01'), '지원 중');
});

test('달까지만 나온 값은 그 달 마지막 날까지 지원하고 날짜를 만들지 않는다', () => {
	assert.equal(supportStatus(version('1', '2027-10', 'month'), '2027-10-31'), '곧 종료');
	assert.equal(supportStatus(version('1', '2027-10', 'month'), '2027-11-01'), '지원 종료');
	assert.equal(supportStatus(version('1', '2028-02', 'month'), '2028-02-29'), '곧 종료');
	assert.equal(supportDate(version('1', '2027-10', 'month')), '2027년 10월');
	assert.equal(supportDate(version('1', '2026-12-31')), '2026년 12월 31일');
});

test('날짜가 없는 버전은 ended면 지원 종료와 날짜 미발표, 아니면 지원 중과 종료일 미발표다', () => {
	assert.equal(supportStatus(undated('1'), '2026-12-25'), '지원 중');
	assert.equal(supportStatus(undated('1', { ended: true }), '2026-12-25'), '지원 종료');
	assert.equal(supportDate(undated('1')), '종료일 미발표');
	assert.equal(supportDate(undated('1', { ended: true })), '날짜 미발표');
});

test('최소 보장 시점은 최소 언제까지로 쓰고 다음 종료에서 뺀다', () => {
	const floor = version('17', '2029-01', 'month', { atLeast: true });
	assert.equal(supportDate(floor), '최소 2029년 1월까지');
	assert.equal(supportStatus(floor, '2029-01-31'), '지원 중');
	assert.equal(supportStatus(floor, '2029-02-01'), '확인 필요');
	assert.equal(schedule('2026-12-24', product('Java', [floor]), product('DB', [version('1', '2030-01-01')])).nextText, 'DB 1, 2030년 1월 1일');
});

test('다음 종료는 오늘 이후 가장 먼저 끝나는 버전이며 같은 날이면 모두 쓴다', () => {
	const products = [product('가', [version('1', '2026-12-23'), version('2', '2027-04-30')]), product('나', [version('3', '2027-04-30'), version('4', '2028-04-30')])];
	assert.equal(schedule('2026-12-24', ...products).nextText, '가 2 및 나 3, 2027년 4월 30일');
	assert.equal(schedule('2027-04-30', ...products).nextText, '가 2 및 나 3, 2027년 4월 30일');
	assert.equal(schedule('2028-05-01', ...products).nextText, '');
	assert.equal(schedule('2026-12-24', product('가', [version('1', '2027-10', 'month')]), product('나', [version('2', '2027-10-31')])).nextText, '가 1, 2027년 10월 / 나 2, 2027년 10월 31일');
});

test('rolling 제품은 다음 종료 한 줄에서만 빠지고 목록에는 그대로 나온다', () => {
	const products = [product('매달', [version('1', '2027-01-01')], { rolling: true }), product('보통', [version('2', '2027-02-01')])];
	const result = schedule('2026-12-25', ...products);
	assert.equal(result.nextText, '보통 2, 2027년 2월 1일');
	assert.deepEqual(titles(products, {}), ['매달', '보통']);
});

test('제품마다 지원 중과 지난 버전, 다음에 끝나는 버전, 확인일을 나눈다', () => {
	const versions = [version('5', '2029-01', 'month', { atLeast: true }), undated('4'), version('3', '2027-06-30'), version('2', '2027-01-31'), version('1', '2026-01-01'), undated('0', { ended: true })];
	const [mixed, floor, none] = schedule('2026-12-25', product('섞임', versions), product('보장', [version('2', '2030-01', 'month', { atLeast: true }), version('1', '2026-01', 'month', { atLeast: true })]), product('없음', [undated('1')])).products;
	assert.deepEqual(mixed.current.map(item => item.name), ['5', '4', '3', '2']);
	assert.deepEqual(mixed.past.map(item => item.name), ['1', '0']);
	assert.equal(mixed.next.name, '2');
	assert.equal(mixed.checked, '2026.12.24');
	// 지난 최소 보장은 다음에 끝나는 버전으로 고르지 않는다
	assert.equal(floor.next.name, '2');
	assert.equal(none.next, null);
});

test('접힌 줄은 검색한 버전, 없으면 다음 종료를 적고 모두 끝났으면 가장 늦게 끝난 버전을 적는다', () => {
	const [live, gone, empty] = schedule('2026-12-25', product('살아 있음', [version('3', '2028-01-01'), version('2', '2027-01-31'), version('1', '2025-05-05')]),
		product('끝남', [version('8', '2021-12-31'), version('7', '2024-06-30')]), product('빈 목록', [])).products;
	assert.equal(shownVersion(live).name, '2');
	assert.equal(shownVersion({ ...live, matched: ['1'] }).name, '1');
	assert.equal(shownVersion(gone).name, '7');
	assert.equal(shownVersion(empty), null);
});

test('둘째 줄은 확정 날짜에만 종료를 붙이고 검색한 지원 중 버전은 상태를 적는다', () => {
	const rows = schedule('2026-12-25', product('가', [version('4', '2028-01-01'), version('3', '2029-01', 'month', { atLeast: true }), undated('2'), undated('1', { ended: true })])).products[0].versions;
	assert.deepEqual(rows.map(item => versionLine(item)), ['4 버전 2028년 1월 1일 종료', '3 버전 최소 2029년 1월까지', '2 버전 종료일 미발표', '1 버전 지원 종료, 날짜 미발표']);
	assert.equal(versionLine(rows[0], true), '4 버전 지원 중, 2028년 1월 1일 종료');
	assert.equal(versionLine(rows[2], true), '2 버전 지원 중, 종료일 미발표');
});

const springs = [
	product('Spring Boot', [version('4.0.x', '2026-12-31'), version('3.5.x', '2026-06-30')], { kind: '프레임워크', provider: 'Broadcom', aliases: ['스프링 부트', '스프링부트'] }),
	product('Spring Framework', [version('7.0.x', '2027-07-31')], { kind: '프레임워크', provider: 'Broadcom', aliases: ['스프링 프레임워크', '스프링'] })
];

test('제품 낱말은 이름, 별칭, 만든 곳에서 공백 없이 찾고 똑같은 이름을 맨 앞에 둔다', () => {
	for (const q of ['스프링부트', '스프링 부트', 'Spring Boot']) assert.deepEqual(titles(springs, { q }), ['Spring Boot'], q);
	assert.deepEqual(titles(springs, { q: 'broadcom' }), ['Spring Boot', 'Spring Framework']);
	assert.deepEqual(titles(springs, { q: '스프링' }), ['Spring Framework', 'Spring Boot']);
	const go = [product('GoCD', [version('8', '2029-10-31')]), product('Go', [undated('1.25')])];
	assert.deepEqual(titles(go, { q: 'go' }), ['Go', 'GoCD']);
});

test('영문 세 글자 이하는 낱말 처음이나 대문자로 시작하는 끝에서만 맞고 만든 곳은 낱말 전체가 같아야 한다', () => {
	const item = (name, aliases, provider, versions = [undated('1')]) => product(name, versions, { aliases, provider });
	const products = [
		item('Microsoft .NET', ['dotnet', '닷넷'], 'Microsoft'),
		item('Kubernetes', ['k8s'], 'Kubernetes'),
		item('Ruby on Rails', ['rails'], 'Rails Core Team'),
		item('Oracle Database', ['Oracle DB', '23ai', '23AI'], 'Oracle'),
		item('Kotlin', ['코틀린'], 'JetBrains'),
		item('MariaDB', ['mariadb'], 'MariaDB Foundation'),
		item('MongoDB', ['mongo'], 'MongoDB'),
		item('MySQL', ['mysql'], 'Oracle'),
		item('PostgreSQL', ['postgres', 'pg'], 'PostgreSQL Global Development Group'),
		item('PHP', ['php'], 'The PHP Group'),
		item('CentOS Linux', ['centos'], 'CentOS Project'),
		item('Node.js', ['node', 'nodejs', '노드'], 'Node.js', [undated('20'), undated('18')]),
		item('Vue', ['vuejs', 'vue.js'], 'Vue.js Team', [undated('3.5'), undated('2.7')]),
		item('Go', ['golang'], 'The Go Team'),
		item('Django', ['django', '장고'], 'Django Software Foundation'),
		item('Angular', ['앵귤러'], 'Google'),
		item('Amazon EKS', ['AWS EKS'], 'Amazon Web Services'),
		item('Amazon Linux', ['AL2023'], 'AWS'),
		item('Java (Eclipse Temurin)', ['자바', 'JDK'], 'Eclipse Adoptium', [undated('21'), undated('17')])
	];
	const found = q => titles(products, { q, sort: 'name' });
	assert.deepEqual(found('AI'), []);
	assert.deepEqual(found('net'), ['Microsoft .NET']);
	assert.deepEqual(found('pg'), ['PostgreSQL']);
	assert.deepEqual(found('db'), ['MariaDB', 'MongoDB', 'Oracle Database']);
	assert.deepEqual(found('sql'), ['MySQL', 'PostgreSQL']);
	assert.deepEqual(found('os'), ['CentOS Linux']);
	assert.deepEqual(found('js'), ['Node.js', 'Vue']);
	assert.deepEqual(found('go'), ['Go']);
	assert.deepEqual(found('aws'), ['Amazon EKS', 'Amazon Linux']);
	assert.deepEqual(found('jdk'), ['Java (Eclipse Temurin)']);
	// 네 글자 이상은 낱말 중간에서도 맞는다
	assert.deepEqual(found('brain'), ['Kotlin']);
	const hit = q => list(products, { q }).map(value => [value.name, value.matched]);
	assert.deepEqual(hit('자바 17'), [['Java (Eclipse Temurin)', ['17']]]);
	assert.deepEqual(hit('vue3'), [['Vue', ['3.5']]]);
	assert.deepEqual(hit('node20'), [['Node.js', ['20']]]);
});

test('숫자 낱말은 버전이라 점으로 나눈 자리끼리 비교한다', () => {
	const products = [product('가', [version('3.50', '2027-01-01'), version('3.5', '2027-01-01'), version('4.0.x', '2027-01-01'), version('19c', '2027-01-01'), version('22.04', '2027-01-01')])];
	const matched = q => list(products, { q })[0]?.matched || [];
	assert.deepEqual(matched('3'), ['3.50', '3.5']);
	assert.deepEqual(matched('3.5'), ['3.5']);
	assert.deepEqual(matched('4.0'), ['4.0.x']);
	assert.deepEqual(matched('4.0.x'), ['4.0.x']);
	assert.deepEqual(matched('19'), ['19c']);
	assert.deepEqual(matched('19c'), ['19c']);
	assert.deepEqual(matched('22.04'), ['22.04']);
});

test('붙여 쓴 낱말은 맞는 제품이 없을 때만 글자와 숫자로 나눈다', () => {
	const products = [
		product('Node.js', [version('20', '2027-04-30'), version('18', '2025-04-30')], { aliases: ['node', '노드'] }),
		product('Java', [version('17', '2029-01-01')], { aliases: ['자바', 'jdk'] }),
		product('Amazon Linux', [version('2023', '2028-03-31')], { aliases: ['AL2023', 'AL2'] }),
		product('Oracle Database', [version('23ai', '2027-01-01'), version('19c', '2027-04-30')], { aliases: ['오라클', '23ai'] }),
		product('Windows Server', [version('23H2 (AC)', '2026-05-12'), version('2012 R2', '2023-10-10')], { aliases: ['윈도우 서버'] })
	];
	const hit = q => list(products, { q }).map(item => [item.name, item.matched]);
	assert.deepEqual(hit('node20'), [['Node.js', ['20']]]);
	assert.deepEqual(hit('자바17'), [['Java', ['17']]]);
	assert.deepEqual(hit('node v20'), [['Node.js', ['20']]]);
	// 낱말 전체로 찾히면 나누지 않는다
	assert.deepEqual(hit('AL2023'), [['Amazon Linux', []]]);
	assert.deepEqual(hit('23ai'), [['Oracle Database', []]]);
	assert.deepEqual(hit('오라클 19c'), [['Oracle Database', ['19c']]]);
	// 버전 이름 속 글자는 그대로 쳐도 찾히고 없는 버전을 만들지 않는다
	assert.deepEqual(list(products, { q: '윈도우 서버 2012 R2' }).map(item => [item.matched, item.missing]), [[['2012 R2'], '']]);
	assert.deepEqual(hit('윈도우 서버 23H2'), [['Windows Server', ['23H2 (AC)']]]);
});

test('검색한 버전이 있는 제품만 남기고 어느 제품에도 없으면 제품은 두고 없다고 적는다', () => {
	const found = list(springs, { q: '스프링 3.5' });
	assert.deepEqual(found.map(item => [item.name, item.matched, item.missing]), [['Spring Boot', ['3.5.x'], '']]);
	assert.deepEqual(list(springs, { q: '스프링 9.9' }).map(item => [item.name, item.missing]), [['Spring Framework', '9.9'], ['Spring Boot', '9.9']]);
	assert.deepEqual(titles(springs, { q: '7.0' }), ['Spring Framework']);
	assert.deepEqual(titles(springs, { q: '9.9' }), []);
	// 이름을 그대로 친 제품은 버전이 없어도 남는다
	const go = [product('Go', [undated('1.25')]), product('GoCD', [version('4.2', '2027-04-30')])];
	assert.deepEqual(list(go, { q: 'go 4' }).map(item => [item.name, item.missing]), [['Go', '4'], ['GoCD', '']]);
});

test('종료 빠른 순은 확정 날짜, 최소 보장, 날짜 없음, 모두 끝남 순이고 이름순과 분류를 고를 수 있다', () => {
	const products = [
		product('끝남', [version('1', '2020-01-01')]),
		product('미발표', [undated('1')]),
		product('보장', [version('1', '2026-12', 'month', { atLeast: true })]),
		product('나중', [version('1', '2028-01-01')], { kind: 'DB' }),
		product('먼저', [version('1', '2027-01-01')], { kind: 'DB' }),
		product('같은 날 B', [version('1', '2027-06-01')]),
		product('같은 날 A', [version('1', '2027-06-01')])
	];
	assert.deepEqual(titles(products, {}), ['먼저', '같은 날 A', '같은 날 B', '나중', '보장', '미발표', '끝남']);
	assert.deepEqual(titles(products, { sort: 'name' }), ['같은 날 A', '같은 날 B', '끝남', '나중', '먼저', '미발표', '보장']);
	assert.deepEqual(titles(products, { kind: 'DB' }), ['먼저', '나중']);
});

test('지원 종료 자료의 필수 값과 주소, 날짜, 중복을 확인한다', () => {
	const unique = values => new Set(values).size === values.length;
	assert.ok(SUPPORT.products.length);
	for (const key of ['name', 'slug']) assert.ok(unique(SUPPORT.products.map(item => item[key])), key);
	for (const item of SUPPORT.products) {
		for (const key of ['name', 'provider', 'basis']) assert.ok(item[key]?.trim(), `${item.name} ${key}`);
		assert.match(item.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, item.name);
		assert.ok(['언어', '프레임워크', 'DB', '도구', '운영체제'].includes(item.kind), item.name);
		assert.ok(item.aliases.length >= 2 && item.aliases.length <= 6, item.name);
		assert.ok(validDate(item.checkedAt), item.name);
		assert.ok(item.rolling === undefined || item.rolling === true, item.name);
		assert.ok(safeUrl(item.url), item.name);
		assert.ok(unique(item.versions.map(value => value.name)), item.name);
		for (const { name, end, precision, atLeast, ended } of item.versions) {
			const label = `${item.name} ${name}`;
			if (end === null) {
				assert.equal(precision, undefined, label);
				assert.equal(atLeast, undefined, label);
				assert.ok(ended === undefined || ended === true, label);
				continue;
			}
			assert.ok(['day', 'month'].includes(precision), label);
			assert.ok(validDate(precision === 'month' ? end + '-01' : end), label);
			assert.ok(atLeast === undefined || atLeast === true, label);
			assert.equal(ended, undefined, label);
		}
	}
	assert.doesNotMatch(JSON.stringify(SUPPORT), /[\u00b7\u318d\u2013\u2014]/u);
});
