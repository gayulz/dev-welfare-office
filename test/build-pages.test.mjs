import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { DATA } from '../data/resources.js';
import { SUPPORT } from '../data/support.js';
import { prepare, select, selectNews } from '../assets/catalog.js';
import { build, changedUrls, staticFooter } from '../scripts/build-pages.mjs';
import { SITE, pages, newsPage, supportPage } from '../scripts/page-list.mjs';

const today = '2026-12-24';
const root = fileURLToPath(new URL('../', import.meta.url));
const temp = mkdtempSync(join(tmpdir(), 'dev-seo-test-'));
after(() => rmSync(temp, { recursive: true, force: true }));

const news = JSON.parse(readFileSync(join(root, 'data/news.json'), 'utf8'));
const rows = prepare(DATA, today);
const read = (out, path) => readFileSync(join(out, path), 'utf8');
const html = (out, path) => read(out, path === '' || path.endsWith('/') ? path + 'index.html' : path);
const entities = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", apos: "'" };
const decode = text => text.replace(/&(amp|lt|gt|quot|#39|apos);/g, (_, key) => entities[key]);
const directAnswer = (out, path) => decode(html(out, path).match(/<p class="answer">([\s\S]*?)<\/p>/)[1].replace(/<[^>]*>/g, ''));
const metaDescription = (out, path) => decode(html(out, path).match(/<meta name="description" content="([^"]+)"/)[1]);
const datedProducts = support => support.products.filter(product => product.versions.some(version => version.end));
const generatedPaths = (posts, support) => [
	...pages.map(page => page.path), newsPage.path, supportPage.path,
	...datedProducts(support).map(product => `${supportPage.path}${product.slug}/`),
	...posts.map(post => `news/${post.date}/`)
];
const graph = text => {
	const scripts = [...text.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
	assert.equal(scripts.length, 1);
	return JSON.parse(scripts[0][1])['@graph'];
};
const itemTitles = text => [...text.matchAll(/<section class="entry"[^>]*>\s*<h[23]>([\s\S]*?)<\/h[23]>|<li><a href="[^"#]+#[^"]+">([^<]*)<\/a>/g)].map(match => decode(match[1] ?? match[2]));

function fixture(name, options) {
	const out = join(temp, name);
	mkdirSync(out);
	for (const file of ['index.html', 'privacy.html', 'about.html', '404.html', 'manifest.webmanifest', 'sw.js']) {
		if (existsSync(join(root, file))) copyFileSync(join(root, file), join(out, file));
	}
	cpSync(join(root, 'assets'), join(out, 'assets'), { recursive: true });
	build({ today, out, ...options });
	return out;
}

const real = fixture('real', { data: DATA, news });

let serial = 0;
const item = (title, subs, extra = {}) => ({ title, subs, provider: '기관 & "제공처"', summary: '설명 <script>태그</script> & "인용"', note: '유의할 점', cost: '무료', checkedAt: '2026-12-20', url: `https://example.com/item/${++serial}?a=1&b=2`, ...extra });
const hostile = '한글 <script>태그</script> & "\'"';
const syntheticData = {
	benefits: [
		item('모집 중 지원', ['국비 재직자', '국비 구직자'], { applyStart: '2026-12-20', applyBy: today, target: '누구나' }),
		item('다음 모집 지원', ['국비 구직자'], { applyStart: '2027-01-01', applyBy: '2027-01-31' }),
		item('마감된 지원', ['그 밖의 지원', '별도 지원'], { applyBy: '2026-12-23' }),
		item('마감된-지원-2', ['별도 지원'])
	],
	events: [
		item('지난 행사', ['컨퍼런스'], { startDate: '2026-12-22', endDate: '2026-12-23' }),
		item('접수 끝난 대회', ['해커톤'], { startDate: '2027-01-01', applyBy: '2026-12-23' }),
		item('다가오는 행사', ['컨퍼런스'], { startDate: '2027-01-01', applyBy: '2026-12-23' }),
		item('오늘 마감 대회', ['해커톤'], { startDate: '2027-01-02', applyBy: today }),
		item('정기 행사 이름', ['컨퍼런스'], { kind: 'recurring' })
	],
	learning: [
		item(hostile, ['학습 사이트'], { field: '개발', level: '입문', language: '한국어' }),
		item('한글 script 태그 script', ['학습 사이트'], { cost: '일부 무료' }),
		item('한글-script-태그-script-2', ['학습 사이트']),
		item('main', ['학습 사이트'], { url: 'javascript:alert(1)' }),
		item('무료 대학 강의', ['대학 강의'])
	],
	certificates: [
		item('회차 시험', ['국가기술'], { kind: '국가기술자격', target: '응시 자격', validity: '3년', rounds: [
			{ name: '끝난 회차', applyStart: '2026-12-01', applyEnd: '2026-12-23' },
			{ name: '오늘 마감 회차', applyStart: '2026-12-20', applyEnd: today, examDate: '2027-01-01' },
			{ name: '다음 회차', applyStart: '2027-01-02', applyEnd: '2027-01-05', examDate: '2027-01-20', examEnd: '2027-01-21' },
			{ name: '시작일 미정 회차', applyStart: null, applyEnd: '2027-02-01', examDate: null },
			{ name: '접수일 미정 회차', applyStart: null, applyEnd: null }
		] }),
		item('일정 없는 시험', ['해외'], { rounds: [] }),
		item('다음 접수 시험', ['국가공인'], { rounds: [{ name: '첫 회차', applyStart: '2027-01-06', applyEnd: '2027-01-08' }] }),
		item('민간 시험', ['민간'], { rounds: [{ name: '접수 회차', applyStart: '2026-12-10', applyEnd: '2026-12-31' }] })
	]
};
const syntheticNews = Array.from({ length: 31 }, (_, index) => ({
	date: new Date(Date.UTC(2026, 10, 24 + index)).toISOString().slice(0, 10),
	title: index === 30 ? hostile : '같은 제목의 뉴스', intro: '소개',
	items: [{ title: hostile, body: '본문 <script>위험</script> & "인용"', sources: [{ name: '원문 & "제목"', url: 'https://example.com/news?a=1&b=2' }] }]
}));
const syntheticSupport = { products: [
	{
		slug: 'sample', kind: '도구', name: hostile, provider: '기관', aliases: ['예제', 'sample'],
		url: 'https://example.com/support?a=1&b=2', basis: '기준 <설명>', checkedAt: '2026-12-19',
		versions: [{ name: '2', end: '2027-04', precision: 'month' }, { name: '1', end: '2026-12-23', precision: 'day' }]
	},
	{
		slug: 'minimum', kind: '언어', name: '최소 보장', provider: '기관', aliases: ['보장', 'minimum'],
		url: 'javascript:alert(1)', basis: '최소 보장 시점입니다.', checkedAt: '2026-12-20',
		versions: [{ name: '3', end: '2029-01', precision: 'month', atLeast: true }]
	},
	{
		slug: 'policy', kind: '도구', name: '정책만 공개', provider: '기관', aliases: ['정책', 'policy'],
		url: 'https://example.com/policy', basis: '최신 버전만 지원합니다.', checkedAt: '2026-12-21',
		versions: [{ name: '4', end: null }]
	}
] };
const synthetic = fixture('synthetic', { data: syntheticData, news: syntheticNews, support: syntheticSupport });
const longEvent = '긴 행사 이름 '.repeat(30).trim();
const longStory = '긴 소식 제목 '.repeat(30).trim();
const story = title => ({ title, body: '본문', sources: [{ name: '출처', url: 'https://example.com/news' }] });
const copyCases = fixture('copy-cases', {
	data: {
		benefits: [item('상시 제도', ['국비 재직자']), item('다음 지원', ['국비 구직자'], { applyStart: '2027-01-01', applyBy: '2027-01-31' })],
		events: [item(longEvent, ['해커톤'], { startDate: '2027-01-02', applyBy: today })],
		learning: [
			item('무료 사이트', ['학습 사이트']),
			item('일부 무료 사이트', ['학습 사이트'], { cost: '일부 무료' }),
			item('비용 안내 없는 사이트', ['학습 사이트'], { cost: '참가비 안내 없음' }),
			item('무료 체험', ['체험형 학습']),
			item('비용 안내 없는 체험', ['체험형 학습'], { cost: '참가비 안내 없음' })
		]
	},
	news: [
		{ date: '2026-12-23', title: '설명 확인', intro: '오늘의 소식을 정리했습니다.', items: [story('첫 번째 소식'), story(longStory)] },
		{ date: '2026-12-22', title: '긴 소개 확인', intro: `짧은 소개입니다. ${'긴 소개 내용 '.repeat(30).trim()}.`, items: [story('소식')] }
	]
});

test('광고를 불러오지 않고 모든 공개 페이지의 머리에 같은 애드센스 확인 태그를 한 번만 넣는다', () => {
	const tag = /<meta name="google-adsense-account" content="ca-pub-\d{16}">/g;
	const account = html(real, '').match(tag);
	assert.equal(account?.length, 1);
	for (const path of ['', 'about.html', 'privacy.html', ...generatedPaths(news, SUPPORT)]) {
		const text = html(real, path);
		const head = text.match(/<head>([\s\S]*?)<\/head>/)[1];
		assert.deepEqual(head.match(tag), account, path);
		assert.doesNotMatch(text, /adsbygoogle\.js/, path);
	}
});

test('모든 정적 페이지는 고유한 머리 정보와 하나의 h1을 가진다', () => {
	for (const [out, posts, support] of [[real, news, SUPPORT], [synthetic, syntheticNews, syntheticSupport]]) {
		const titles = new Set(), descriptions = new Set(), canonicals = new Set();
		for (const path of generatedPaths(posts, support)) {
			const text = html(out, path);
			const title = decode(text.match(/<title>(.*?)<\/title>/)[1]);
			const description = decode(text.match(/<meta name="description" content="([^"]+)"/)[1]);
			const canonical = text.match(/<link rel="canonical" href="([^"]+)"/)[1];
			assert.ok(!titles.has(title) && !descriptions.has(description) && !canonicals.has(canonical), path);
			assert.ok([...description].length > 0 && [...description].length <= 160, path);
			assert.ok(title.endsWith(' | 개발자 혜택서랍'), path);
			assert.ok(!title.includes('{year}'), path);
			assert.equal(canonical, SITE + path);
			assert.equal([...text.matchAll(/<h1\b/g)].length, 1, path);
			for (const property of ['type', 'title', 'description', 'url', 'image', 'image:width', 'image:height', 'locale', 'site_name']) assert.ok(text.includes(`property="og:${property}"`), `${path} ${property}`);
			for (const asset of ['style.css?v=site-version', 'pages.css?v=site-version', 'favicon.svg', 'feed.xml', 'summary_large_image']) assert.ok(text.includes(asset), `${path} ${asset}`);
			assert.equal(text.includes('assets/support.css?v=site-version'), path.startsWith(supportPage.path), path);
			assert.doesNotMatch(text, /<(?:article|header)\b/);
			titles.add(title); descriptions.add(description); canonicals.add(canonical);
		}
	}
});

test('화면에는 고른 자료가 빠짐없이 있고 구조화 목록의 수, 이름, 순서가 맞는다', () => {
	for (const [out, prepared] of [[real, rows], [synthetic, prepare(syntheticData, today)]]) {
		for (const page of pages) {
			const chosen = select(prepared, page);
			const expected = chosen.map(row => row.title);
			const text = html(out, page.path);
			const displayed = itemTitles(text);
			const expectedDisplayed = page.sub ? expected : chosen.flatMap(row => Array(row.subs.length || 1).fill(row.title));
			assert.deepEqual([...displayed].sort(), [...expectedDisplayed].sort(), page.path);
			if (page.sub) assert.deepEqual(displayed, expected, page.path);
			const decoded = decode(text);
			for (const row of chosen) assert.ok(decoded.includes(row.summary), `${page.path} ${row.title} 소개`);
			const [collection, crumbs] = graph(text);
			assert.equal(collection['@type'], 'CollectionPage');
			assert.equal(collection.isPartOf['@id'], SITE + '#website');
			assert.equal(collection.mainEntity['@type'], 'ItemList');
			const unique = [...new Set(displayed)];
			assert.equal(collection.mainEntity.numberOfItems, expected.length);
			assert.deepEqual(collection.mainEntity.itemListElement.map(item => item.name), unique, page.path);
			assert.deepEqual(collection.mainEntity.itemListElement.map(item => item.position), unique.map((_, index) => index + 1));
			assert.equal(crumbs['@type'], 'BreadcrumbList');
			assert.equal(crumbs.itemListElement.at(-1).item, SITE + page.path);
			assert.ok(!graph(text).some(node => node['@type'] === 'Event'));
		}
	}
});

test('묶음의 이름, 순서, 건수가 세부 페이지와 같고 상세 앵커는 겹치지 않는다', () => {
	for (const [out, prepared] of [[real, rows], [synthetic, prepare(syntheticData, today)]]) {
		for (const page of pages.filter(page => !page.sub)) {
			const text = html(out, page.path);
			const expectedGroups = new Set(select(prepared, page).flatMap(row => row.subs));
			const ordered = pages.filter(child => child.tab === page.tab && child.sub && expectedGroups.has(child.sub));
			const order = [...ordered.map(child => child.sub), ...[...expectedGroups].filter(sub => !ordered.some(child => child.sub === sub))];
			const groups = [...text.matchAll(/<section class="group"><h2>(.*?) <span class="count">(\d+)건<\/span><\/h2>([\s\S]*?)(?=<section class="group">|<\/main>)/g)];
			assert.equal(groups.length, order.length, page.path);
			for (const [index, [, heading, count, contents]] of groups.entries()) {
				const sub = order[index];
				const child = ordered.find(item => item.sub === sub);
				const name = child?.name || (page.tab === 'certificates' && sub === '민간' ? '민간 자격증' : sub);
				assert.equal(decode(heading.replace(/<[^>]*>/g, '')), name, page.path);
				const expected = select(prepared, { ...page, sub }).map(row => row.title);
				assert.equal(Number(count), expected.length, sub);
				assert.deepEqual(itemTitles(contents), expected, sub);
				if (child) assert.deepEqual(itemTitles(html(out, child.path)), expected, child.path);
			}
		}
	}
	const benefits = html(synthetic, 'benefits/');
	const ids = [...benefits.matchAll(/<section class="entry" id="([^"]+)"[^>]*>\s*<h3>마감된 지원<\/h3>/g)].map(match => match[1]);
	assert.equal(ids.length, 2);
	assert.equal(new Set(ids).size, 2);
	assert.ok(ids.includes('마감된-지원') && !ids.includes('마감된-지원-2'));
	assert.match(benefits, /id="마감된-지원-2"[^>]*>\s*<h3>마감된-지원-2<\/h3>/);
});

test('세부 페이지에서 자료가 6건 이상일 때만 접힌 바로 찾기 목록이 있고 링크는 실제 상세 제목을 가리킨다', () => {
	const data = { learning: [
		...[hostile, '한글 script 태그 script', 'main', '학습 4', '학습 5', '학습 6'].map(title => item(title, ['학습 사이트'])),
		...Array.from({ length: 5 }, (_, index) => item(`강의 ${index + 1}`, ['대학 강의']))
	] };
	const limits = fixture('toc-limits', { data, news: [] });
	for (const [out, prepared] of [[real, rows], [limits, prepare(data, today)]]) {
		for (const page of pages) {
			const text = html(out, page.path);
			const chosen = select(prepared, page);
			const toc = text.match(/<details class="toc"[^>]*>[\s\S]*?<\/details>/)?.[0];
			if (!page.sub || chosen.length < 6) {
				assert.equal(toc, undefined, page.path);
				continue;
			}
			assert.ok(toc.startsWith(`<details class="toc"><summary>목록에서 바로 찾기 (${chosen.length})</summary>`), page.path);
			const links = [...toc.matchAll(/<li><a href="#([^"]+)">([^<]*)<\/a>/g)];
			const entries = [...text.matchAll(/<section class="entry" id="([^"]+)"[^>]*>\s*<h2>([^<]*)<\/h2>/g)];
			assert.deepEqual(links.map(match => [decodeURIComponent(match[1]), decode(match[2])]), entries.map(match => [decode(match[1]), decode(match[2])]), page.path);
			assert.deepEqual(links.map(match => decode(match[2])), chosen.map(row => row.title), page.path);
			assert.ok(text.indexOf('class="landing-head"') < text.indexOf(toc) && text.indexOf(toc) < text.indexOf('<div class="entries">'), page.path);
		}
	}
});

test('지나간 행사는 빼고 직접 답과 회차는 기준일에 맞게 적는다', () => {
	const events = html(synthetic, 'events/');
	assert.doesNotMatch(events, /지난 행사|접수 끝난 대회/);
	assert.match(events, /2027 개발자 행사 일정/);
	assert.match(events, /2026년 12월 24일 기준으로 행사와 대회 3건을 안내합니다/);
	assert.match(events, /접수 마감이 가장 가까운 것은 2026년 12월 24일에 접수를 마치는 오늘 마감 대회/);
	assert.match(html(synthetic, 'events/conferences/'), /<dt>일정<\/dt><dd>정기 행사<\/dd>/);
	assert.match(html(synthetic, 'events/conferences/'), /<dt>접수 마감<\/dt>/);
	const certificates = html(synthetic, 'certificates/national/');
	assert.match(certificates, /접수 일정이 발표된 시험 가운데 지금 접수 중인 것은 1건입니다/);
	assert.match(certificates, /2027년 1월 2일에 접수를 시작하는 회차 시험 다음 회차/);
	assert.match(certificates, /오늘 마감 회차/);
	assert.match(certificates, /다음 회차/);
	assert.match(certificates, /<\/time>\u00a0~ <time datetime="2026-12-24">/);
	assert.match(certificates, /시작일 미정 회차<\/th><td>미발표\u00a0~ <time datetime="2027-02-01">[^<]+<\/time><\/td><td>미발표<\/td>/);
	assert.doesNotMatch(certificates.split('</head>')[0], /\u00a0/);
	assert.doesNotMatch(certificates, /끝난 회차|접수일 미정 회차/);
	const unscheduled = html(synthetic, 'certificates/global/');
	assert.match(unscheduled, /접수 일정<\/dt><dd>다음 일정 미발표/);
	assert.doesNotMatch(unscheduled, /<table/);
	const empty = html(synthetic, 'events/contests/');
	assert.match(empty, /<title>개발자 공모전 모음/);
	assert.match(empty, /지금 안내할 공모전 자료가 없습니다\. 새 공고를 확인하면 올립니다\./);
	assert.doesNotMatch(empty, /<section class="entry"/);
});

test('실린 일정이 없으면 제목에 해를 붙이지 않는다', () => {
	const title = out => html(out, 'events/hackathons/').match(/<title>(.*?)<\/title>/)[1];
	assert.match(title(real), /^\d{4} 해커톤 일정 모음/);
	assert.match(title(fixture('undated', { today: '2099-01-01' })), /^해커톤 일정 모음/);
});

test('모집 기간과 접수 일정이 없는 자료를 0건으로 오해하게 하지 않는다', () => {
	assert.match(directAnswer(synthetic, 'benefits/'), /모집 기간이 정해진 지원 가운데 지금 모집 중인 것은 1건입니다\./);
	assert.equal(directAnswer(copyCases, 'benefits/'), '2026년 12월 24일 기준으로 복지 지원 2건을 안내합니다.');
	assert.equal(directAnswer(copyCases, 'benefits/employed/'), '2026년 12월 24일 기준으로 재직자 국비지원 1건을 안내합니다.');
	assert.equal(directAnswer(synthetic, 'certificates/global/'), '2026년 12월 24일 기준으로 해외 자격증 1건을 안내합니다. 응시 일정은 각 공식 페이지에서 확인해야 합니다.');
	const future = directAnswer(synthetic, 'certificates/accredited/');
	assert.doesNotMatch(future, /접수 중인|0건/);
	assert.match(future, /2027년 1월 6일에 접수를 시작하는 다음 접수 시험 첫 회차입니다\./);
});

test('학습 직답은 자료 수와 전체 무료 여부를 자연스럽게 안내한다', () => {
	assert.equal(directAnswer(synthetic, 'learning/'), '2026년 12월 24일 기준으로 무료 학습 자료 5건을 안내합니다. 이 가운데 4건은 전부 무료이고 1건은 일부만 무료입니다.');
	assert.equal(directAnswer(synthetic, 'learning/sites/'), '2026년 12월 24일 기준으로 학습 사이트 4건을 안내합니다. 이 가운데 3건은 전부 무료이고 1건은 일부만 무료입니다.');
	assert.equal(directAnswer(synthetic, 'learning/university/'), '2026년 12월 24일 기준으로 대학 강의 1건을 안내합니다. 모두 무료입니다.');
});

test('비용 안내가 없는 학습 자료를 일부 무료로 세지 않는다', () => {
	assert.equal(directAnswer(copyCases, 'learning/sites/'), '2026년 12월 24일 기준으로 학습 사이트 3건을 안내합니다. 이 가운데 1건은 전부 무료이고 1건은 일부만 무료입니다. 1건은 비용 안내가 없습니다.');
	assert.equal(directAnswer(copyCases, 'learning/interactive/'), '2026년 12월 24일 기준으로 체험형 학습 2건을 안내합니다. 이 가운데 1건은 전부 무료입니다. 1건은 비용 안내가 없습니다.');
});

test('긴 설명은 문장과 소식 제목을 통째로 빼고 뉴스 설명을 날짜로 시작한다', () => {
	const page = pages.find(page => page.path === 'events/hackathons/');
	const count = '2026년 12월 24일 기준으로 해커톤 1건을 안내합니다.';
	assert.equal(metaDescription(copyCases, page.path), `${page.about} ${count}`);
	assert.ok(directAnswer(copyCases, page.path).includes(longEvent));
	assert.equal(metaDescription(copyCases, 'news/2026-12-23/'), '2026년 12월 23일 개발자 뉴스입니다. 오늘의 소식을 정리했습니다. 첫 번째 소식');
	assert.equal(metaDescription(copyCases, 'news/2026-12-22/'), '2026년 12월 22일 개발자 뉴스입니다. 짧은 소개입니다.');
	assert.equal(metaDescription(synthetic, 'news/2026-12-24/'), `2026년 12월 24일 개발자 뉴스입니다. 소개 ${hostile}`);
});

function checkLink(out, path, href) {
	const url = new URL(decode(href), SITE + path);
	if (!url.href.startsWith(SITE)) {
		assert.match(href, /^(?:[a-z][a-z0-9+.-]*:|\/)/i, `${path}: ${href}`);
		return;
	}
	const relative = decodeURIComponent(url.pathname.slice(new URL(SITE).pathname.length));
	const file = relative === '' || relative.endsWith('/') ? relative + 'index.html' : relative;
	assert.ok(existsSync(join(out, file)), `${path}: ${href}`);
	if (url.hash) {
		const ids = [...read(out, file).matchAll(/\bid="([^"]+)"/g)].map(match => decode(match[1]));
		assert.ok(ids.includes(decodeURIComponent(url.hash.slice(1))), `${path}: ${href}`);
	}
}

test('첫 화면 분류 링크와 정적 페이지의 모든 내부 주소 및 앵커가 실제로 있다', () => {
	for (const [out, posts, support] of [[real, news, SUPPORT], [synthetic, syntheticNews, syntheticSupport]]) {
		const generated = generatedPaths(posts, support);
		const paths = ['', 'about.html', 'privacy.html', '404.html', ...generated];
		for (const path of paths) {
			const text = html(out, path);
			for (const [, href] of text.matchAll(/\b(?:href|src)="([^"]+)"/g)) checkLink(out, path, href);
			if (generated.includes(path)) {
				const [schema] = graph(text);
				for (const item of schema.mainEntity?.itemListElement || []) checkLink(out, path, item.url);
				const ids = [...text.matchAll(/\bid="([^"]+)"/g)].map(match => decode(match[1]));
				assert.equal(new Set(ids).size, ids.length, path);
			}
		}
	}
	assert.match(html(synthetic, 'learning/'), /sites\/#%ED%95%9C%EA%B8%80/);
	const inputNav = html(real, '').match(/<nav class="drawers"[^>]*>[\s\S]*?<\/nav>/)[0];
	const outputNav = html(real, 'events/hackathons/').match(/<nav class="drawers"[^>]*>[\s\S]*?<\/nav>/)[0];
	assert.equal(outputNav.replaceAll('href="../../', 'href="'), inputNav);
});

test('정적 바닥글은 외부 주소와 현재 위치 링크를 보존하고 단추를 뺀다', () => {
	const input = `<footer class="bottom">
		<a href="https://example.com/">사이트</a>
		<a href='mailto:contact@example.com'>문의</a>
		<a href="/about.html">소개</a>
		<a href="//example.com/">외부 문서</a>
		<a href="about.html#faq">질문</a>
		<a href="privacy.html">개인정보처리방침</a>
		<div class="footer-actions"><button type="button" id="install"><span>홈 화면에 설치</span><svg><path d="M0 0"/></svg></button><a href="#top">맨 위로</a></div>
	</footer>`;
	const footer = staticFooter(input, '../../');
	assert.deepEqual([...footer.matchAll(/href=(["'])(.*?)\1/g)].map(match => match[2]), [
		'https://example.com/', 'mailto:contact@example.com', '/about.html', '//example.com/', '../../about.html#faq', '../../privacy.html', '../../about.html', '#top'
	]);
	assert.doesNotMatch(footer, /<button\b|홈 화면에 설치/i);
	const actual = html(real, 'events/hackathons/').match(/<footer\b[^>]*>[\s\S]*?<\/footer>/)[0];
	assert.doesNotMatch(actual, /<button\b/);
	assert.deepEqual([...actual.matchAll(/href="([^"]+)"/g)].map(match => match[1]), ['../../privacy.html', '../../about.html', '#top']);
	assert.match(actual, /개인정보처리방침<\/a>\s*<a class="text-link" href="\.\.\/\.\.\/about\.html">혜택서랍 소개<\/a>\s*<div class="footer-actions">/);
});

test('사이트맵은 실제 페이지와 자료 날짜를 쓰고 0건인 분류는 제외한다', () => {
	for (const [out, prepared, posts, support] of [[real, rows, news, SUPPORT], [synthetic, prepare(syntheticData, today), syntheticNews, syntheticSupport]]) {
		const xml = read(out, 'sitemap.xml');
		const entries = [...xml.matchAll(/^<url><loc>([^<]+)<\/loc>(?:<lastmod>([^<]+)<\/lastmod>)?<\/url>$/gm)].map(match => [decode(match[1]), match[2]]);
		assert.equal(entries.length, [...xml.matchAll(/<url>/g)].length);
		const date = values => values.sort().at(-1);
		const expected = new Map([[SITE, date([...prepared.map(row => row.checkedAt), ...posts.map(post => post.date)])], [SITE + 'about.html', undefined]]);
		for (const page of pages) {
			const chosen = select(prepared, page);
			if (chosen.length) expected.set(SITE + page.path, date(chosen.map(row => row.checkedAt)));
		}
		expected.set(SITE + 'news/', date(posts.map(post => post.date)));
		expected.set(SITE + supportPage.path, date(support.products.map(product => product.checkedAt)));
		for (const product of datedProducts(support)) expected.set(`${SITE}${supportPage.path}${product.slug}/`, product.checkedAt);
		for (const post of posts) expected.set(SITE + `news/${post.date}/`, post.date);
		assert.equal(entries.length, expected.size);
		assert.deepEqual(new Map(entries), expected);
		for (const [url] of entries) checkLink(out, '', url);
	}
});

test('지원 종료 목차의 다음 종료와 제품별 공식 링크, 확인일을 같은 자료에서 가져온다', () => {
	assert.equal(directAnswer(synthetic, supportPage.path), `2026년 12월 24일 기준으로 다음 종료는 ${hostile} 2, 2027년 4월입니다.`);
	const index = html(synthetic, supportPage.path);
	const sample = html(synthetic, supportPage.path + 'sample/');
	const minimum = html(synthetic, supportPage.path + 'minimum/');
	assert.doesNotMatch(index, /<table|<script>태그/);
	assert.ok(decode(index).includes(hostile));
	const search = decode(sample.match(/href="([^"]+)"><span>앱에서 검색하기<\/span>/)[1]);
	assert.equal(search, `../../../?tab=news&view=support&q=${encodeURIComponent(hostile)}`);
	assert.match(sample, /href="https:\/\/example\.com\/support\?a=1&amp;b=2"/);
	assert.ok(sample.includes('기준 &lt;설명&gt;') && !sample.includes('<script>태그'));
	assert.match(sample, /확인일 <time datetime="2026-12-19">/);
	assert.match(minimum, /<th scope="row" role="rowheader">3<\/th>\s*<td role="cell">최소 2029년 1월까지<\/td>/);
	assert.match(minimum, /공식 링크 확인 필요/);
	assert.doesNotMatch(minimum, /href="javascript:/i);
	assert.match(html(synthetic, newsPage.path), /href="end-of-support\/"/);
	const llms = read(synthetic, 'llms.txt');
	assert.ok(llms.includes(`](${SITE}${supportPage.path}): 확인일 2026-12-21.`));
	assert.ok(llms.includes(`](${SITE}${supportPage.path}sample/): 확인일 2026-12-19.`));
	assert.ok(!llms.includes(`${SITE}${supportPage.path}policy/`));
});

test('문자열을 이스케이프하고 안전한 공식 링크만 쓴다', () => {
	const text = html(synthetic, 'learning/sites/');
	assert.ok(!text.includes('<script>태그</script>'));
	assert.ok(text.includes('&lt;script&gt;태그&lt;/script&gt; &amp; &quot;&#39;&quot;'));
	assert.ok(text.includes('기관 &amp; &quot;제공처&quot;'));
	assert.match(text, /href="https:\/\/example\.com\/item\/\d+\?a=1&amp;b=2"/);
	assert.doesNotMatch(text, /href="javascript:/i);
	assert.ok(text.includes('공식 링크 확인 필요'));
	assert.equal(graph(text)[0].mainEntity.itemListElement[0].name, hostile);
	assert.ok(text.includes('\\u003cscript>'));
});

test('뉴스 목록과 날짜 글, RSS와 llms 안내서에 실제 소식을 담는다', () => {
	const ordered = selectNews(syntheticNews, '');
	const listing = html(synthetic, 'news/');
	assert.deepEqual([...listing.matchAll(/<li><a href="(\d{4}-\d{2}-\d{2})\/">/g)].map(match => match[1]), ordered.map(post => post.date));
	const article = html(synthetic, `news/${ordered[0].date}/`);
	const [schema, crumbs] = graph(article);
	assert.equal(schema['@type'], 'NewsArticle');
	assert.equal(schema.headline, hostile);
	assert.equal(schema.description, ordered[0].intro);
	assert.equal(schema.datePublished, ordered[0].date);
	assert.equal(schema.publisher['@id'], SITE + '#site');
	assert.equal(schema.author.name, '개발자 혜택서랍');
	assert.equal(crumbs['@type'], 'BreadcrumbList');
	assert.match(article, /AI가 자료를 모아 정리한 글입니다\. 자세한 내용은 출처의 원문을 확인해 주세요\./);
	assert.match(article, /<p class="byline"><time datetime="2026-12-24">[^<]*<\/time><br>AI가 자료를 모아 정리한 글입니다\./);
	assert.match(article, /<p class="topic">일반 소식<\/p>/);
	assert.match(article, /href="https:\/\/example\.com\/news\?a=1&amp;b=2"/);
	assert.match(article, /본문 &lt;script&gt;위험&lt;\/script&gt; &amp; &quot;인용&quot;/);
	assert.doesNotMatch(article, /<dt>해당하는 경우<\/dt>|<dt>할 일<\/dt>|<a rel="next"/);
	assert.match(article, /rel="prev" href="\.\.\/2026-12-23\/"/);
	assert.match(html(synthetic, 'news/2026-12-23/'), /rel="next" href="\.\.\/2026-12-24\/"/);
	const llms = read(synthetic, 'llms.txt');
	assert.match(llms, /^# 개발자 혜택서랍\n\n> /);
	assert.match(llms, /확인일 2026-12-20/);
	for (const page of pages) assert.ok(llms.includes(`](${SITE}${page.path}): `), page.path);
	assert.equal([...llms.matchAll(/\/news\/\d{4}-\d{2}-\d{2}\/\)/g)].length, 10);
	assert.ok(llms.includes('정부 기관과 관계가 없습니다'));
	const feed = read(synthetic, 'feed.xml');
	assert.match(feed, /<rss version="2\.0"/);
	assert.deepEqual([...feed.matchAll(/<item>\s*<title>[^<]*<\/title>\s*<link>[^<]*\/news\/(\d{4}-\d{2}-\d{2})\//g)].map(match => match[1]), ordered.slice(0, 30).map(post => post.date));
	assert.match(feed, /<description>소개 \/ 한글 &lt;script&gt;태그&lt;\/script&gt; &amp; &quot;&#39;&quot;<\/description>/);
	assert.throws(() => build({ data: {}, news: [{ ...ordered[0], items: [{ ...ordered[0].items[0], sources: [{ name: '출처', url: 'javascript:alert(1)' }] }] }], today, out: temp }), /뉴스 형식/);
});

test('만든 글에 금지한 문장 부호를 넣지 않는다', () => {
	for (const path of [...generatedPaths(syntheticNews, syntheticSupport).map(path => path + 'index.html'), 'llms.txt', 'feed.xml']) assert.doesNotMatch(read(synthetic, path), /[\u00b7\u318d\u2013\u2014]/u, path);
});

test('IndexNow 주소는 사이트맵에서 실제로 달라진 주소만 중복 없이 고른다', () => {
	const line = (path, date = '2026-12-22') => `<url><loc>${SITE}${path}</loc><lastmod>${date}</lastmod></url>`;
	const before = [line(''), line('learning/'), line('events/hackathons/'), '<url><loc>https://example.com/</loc></url>'].join('\n');
	const after = [line(''), line('learning/', '2026-12-23'), line('news/2026-12-24/')].join('\n');
	assert.deepEqual(changedUrls(before, after).sort(), ['learning/', 'news/2026-12-24/', 'events/hackathons/'].map(path => SITE + path).sort());
	assert.deepEqual(changedUrls(after, after), []);
	assert.deepEqual(changedUrls('', after), ['', 'learning/', 'news/2026-12-24/'].map(path => SITE + path));
	assert.deepEqual(changedUrls('', line('learning/?a=1&amp;b=2')), [SITE + 'learning/?a=1&b=2']);
});
