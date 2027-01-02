import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { pages, newsPage, supportPage, supportProductPage, SITE } from '../scripts/page-list.mjs';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
// 손으로 쓴 페이지만 읽으므로 정규식으로 충분하다. 외부 패키지를 넣지 않는다.
const graph = html => [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].flatMap(([, json]) => JSON.parse(json)['@graph']);
const byType = (html, type) => graph(html).find(node => node['@type'] === type);
const plain = html => html.replace(/<[^>]*>/g, '').trim();

test('구조화 데이터가 JSON으로 읽히고 화면의 글과 같다', async () => {
	const index = await read('index.html');
	const site = byType(index, 'WebSite');
	const organization = byType(index, 'Organization');
	assert.equal(site.description, plain(index.match(/<header>[\s\S]*?<p>([\s\S]*?)<\/p>/)[1]));
	assert.equal(site.publisher['@id'], organization['@id']);
	await readFile(new URL('../' + organization.logo.replace(SITE, ''), import.meta.url));

	const about = await read('about.html');
	const shown = [...about.matchAll(/<h3>([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g)].map(([, question, answer]) => [plain(question), plain(answer)]);
	const listed = byType(about, 'FAQPage').mainEntity.map(item => [item.name, item.acceptedAnswer.text]);
	assert.ok(shown.length === 5 || shown.length === 6, `질문 ${shown.length}개`);
	assert.deepEqual(listed, shown);
	const crumbs = [...about.match(/<nav class="crumbs"[\s\S]*?<\/nav>/)[0].matchAll(/<li>([\s\S]*?)<\/li>/g)].map(([, item]) => plain(item));
	assert.deepEqual(byType(about, 'BreadcrumbList').itemListElement.map(item => item.name), crumbs);
	assert.equal(byType(about, 'AboutPage').description, plain(about.match(/<\/h1>\s*<p>([\s\S]*?)<\/p>/)[1]));
});

test('첫 화면, 개인정보처리방침, 소개의 제목과 설명과 대표 주소는 서로 다르다', async () => {
	const files = await Promise.all(['index.html', 'privacy.html', 'about.html'].map(read));
	for (const pattern of [/<title>([^<]+)<\/title>/, /<meta name="description" content="([^"]+)">/, /<link rel="canonical" href="([^"]+)">/]) {
		const values = files.map(html => html.match(pattern)?.[1]);
		assert.ok(values.every(Boolean), String(pattern));
		assert.equal(new Set(values).size, values.length, String(pattern));
	}
});

test('개인정보처리방침에서 광고 쿠키와 맞춤 광고 거부 방법을 안내한다', async () => {
	const privacy = await read('privacy.html');
	const ads = privacy.match(/<h2>광고<\/h2>([\s\S]*?)<\/section>/)[1];
	assert.match(plain(ads), /Google과 제3자 광고 사업자는 광고 쿠키를 사용해 .*이전 방문 기록/);
	assert.match(ads, /href="https:\/\/www\.google\.com\/settings\/ads">Google 광고 설정<\/a>/);
	assert.match(ads, /href="https:\/\/optout\.aboutads\.info\/">WebChoices<\/a>/);
});

test('첫 화면의 분류 링크는 모든 정적 페이지와 뉴스를 가리킨다', async () => {
	const drawers = (await read('index.html')).match(/<nav class="drawers"[\s\S]*?<\/nav>/)[0];
	for (const { path } of [...pages, newsPage, supportPage]) assert.ok(drawers.includes(`href="${path}"`), path);
});

test('제품별 일정 주소는 목차 아래에만 만들고 제목에는 제품명과 EOL을 쓴다', () => {
	assert.equal(supportPage.heading, '언어, 프레임워크, DB 지원 종료 일정');
	assert.equal(supportPage.title, '언어, 프레임워크, DB 지원 종료 일정 (EOL)');
	const product = { slug: 'example-2', name: '예제 도구', checkedAt: '2026-12-21' };
	const page = supportProductPage(product);
	assert.equal(page.path, 'news/end-of-support/example-2/');
	assert.equal(page.heading, '예제 도구 버전별 지원 종료 일정');
	assert.equal(page.title, '예제 도구 버전별 지원 종료 일정 (EOL)');
	assert.equal(page.modified, product.checkedAt);
	assert.throws(() => supportProductPage({ ...product, slug: '../news' }), /제품 주소/);
});

test('정적 지원 일정은 버전 이름을 한 덩어리로 두고 다른 제품 링크를 가로로 배치한다', async () => {
	const css = await read('assets/pages.css');
	assert.match(css, /\.support-version[^{]*\{[^}]*white-space: nowrap/);
	assert.match(css, /\.support-links \{[^}]*display: flex;[^}]*flex-wrap: wrap/);
	assert.match(css, /\.support-links a \{[^}]*min-height: 44px/);
});

test('404의 사이트 안 주소는 모두 도메인 루트에서 시작한다', async () => {
	const html = await read('404.html');
	const base = new URL(SITE).pathname;
	assert.match(html, /<meta name="robots" content="noindex">/);
	const links = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(([, url]) => url);
	for (const url of links) assert.ok(url.startsWith(base), url);
	for (const path of ['', 'benefits/', 'events/', 'learning/', 'certificates/', newsPage.path]) assert.ok(links.includes(base + path), path);
});

test('배포 파일은 새 주소를 쓰고 검색 및 앱 연결 파일을 함께 배포한다', async () => {
	const files = ['robots.txt'];
	for (const [dir, suffix] of [['', '.html'], ['assets/', '.js'], ['scripts/', '.mjs']]) {
		const names = await readdir(new URL('../' + dir, import.meta.url));
		files.push(...names.filter(name => name.endsWith(suffix)).map(name => dir + name));
	}
	const old = /gayulz\.github\.io\/dev-welfare-office|["'`]\/dev-welfare-office\//;
	for (const file of files) assert.ok(!old.test(await read(file)), file + '에 옛 주소가 남았습니다.');
	assert.equal(SITE, 'https://devbenefit.kr/');
	assert.equal(await read('robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: https://devbenefit.kr/sitemap.xml\n');
	const [statement] = JSON.parse(await read('.well-known/assetlinks.json'));
	assert.equal(statement.target.package_name, 'io.github.gayulz.devbenefits');

	const workflow = await read('.github/workflows/pages.yml');
	assert.match(workflow, /^\s*cp .* robots\.txt _site\/$/m);
	assert.match(workflow, /^\s*cp \.well-known\/assetlinks\.json _site\/\.well-known\/$/m);
	assert.match(workflow, /uses: actions\/upload-pages-artifact@v5\s+with:\s+path: _site\s+include-hidden-files: 'true'/);
});

// 조건이 서로 다르면 카드인데 상세를 열 수 없는 화면이 생긴다.
test('카드와 표를 가르는 조건은 CSS와 app.js에서 글자까지 같다', async () => {
	const card = '(max-width: 959px), (max-width: 59.99em)';
	const table = '(min-width: 960px) and (min-width: 60em)';
	const script = await read('assets/app.js');
	assert.equal(script.match(/const media = matchMedia\('([^']*)'\)/)?.[1], card);
	assert.doesNotMatch(script.replaceAll(card, ''), /9\d\dpx/);
	// 글자 크기만 바꾸면 change가 오지 않아서 1rem 크기를 지켜보는 장치가 함께 있어야 한다.
	assert.match(script, /new ResizeObserver\(relayout\)\.observe\(/);
	for (const file of ['assets/style.css', 'assets/features.css']) {
		const queries = [...(await read(file)).matchAll(/@media\s+([^{]+?)\s*\{/g)].map(([, query]) => query)
			// 900px대나 em을 쓰는 폭 조건만 본다. 방향과 높이를 보는 조건, 뉴스의 960px 이하는 카드와 표를 가르지 않는다.
			.filter(query => /9\d\dpx|\dr?em\b/.test(query) && !/orientation|height/.test(query) && query !== '(max-width: 960px)');
		assert.deepEqual([...new Set(queries)].sort(), [card, table].sort(), file);
	}
});
