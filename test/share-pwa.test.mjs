import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import vm from 'node:vm';
import { shareUrl, kakaoMethod, kakaoMessage } from '../assets/share.js';
import { prepare, select, selectNews, parseState } from '../assets/catalog.js';
import { DATA } from '../data/resources.js';

const read = path => readFile(new URL('../' + path, import.meta.url));

test('자료 공유 주소는 한글과 특수문자를 보존하며 모든 자료를 찾는다', () => {
	const rows = prepare(DATA, '1900-01-01');
	for (const row of rows) {
		const url = new URL(shareUrl({ tab: row.group, q: row.title }));
		assert.equal(new URL(shareUrl({ tab: row.group, q: row.title, saved: true })).searchParams.has('saved'), false);
		assert.equal(url.origin + url.pathname, 'https://devbenefit.kr/');
		assert.ok(select(rows, parseState(url.search)).some(found => found.title === row.title), row.title);
	}
	const title = '한글 & C++ / 개발? #1';
	const state = parseState(new URL(shareUrl({ tab: 'learning', q: title })).search);
	assert.equal(state.q, title);
	assert.equal(select(prepare({ learning: [{ title }] }), state)[0].title, title);
	assert.equal(new URL(shareUrl({ tab: 'news', date: '2026-12-23' })).searchParams.get('date'), '2026-12-23');
});

test('지원 종료 일정의 공유 주소는 화면과 검색 조건을 남긴다', () => {
	const url = new URL(shareUrl({ tab: 'news', view: 'support', q: '스프링', kind: '프레임워크', sort: 'name' }));
	assert.deepEqual(Object.fromEntries(url.searchParams), { tab: 'news', view: 'support', q: '스프링', kind: '프레임워크', sort: 'name' });
});

test('카카오톡 단추는 키가 있으면 SDK를, 없으면 터치 기기의 기기 공유를 쓴다', () => {
	assert.equal(kakaoMethod('test-key', { canShare: false, touch: false }), 'sdk');
	assert.equal(kakaoMethod('test-key', { canShare: true, touch: true }), 'sdk');
	assert.equal(kakaoMethod('', { canShare: true, touch: true }), 'device');
	assert.equal(kakaoMethod('', { canShare: true, touch: false }), null);
	assert.equal(kakaoMethod('', { canShare: false, touch: true }), null);
});

test('카카오톡 메시지에 공유할 제목과 주소를 담는다', () => {
	const url = shareUrl({ tab: 'news', date: '2026-12-23' });
	const message = kakaoMessage('소식 제목', url);
	assert.equal(message.content.title, '소식 제목');
	for (const link of [message.content.link, message.buttons[0].link]) assert.deepEqual(link, { webUrl: url, mobileWebUrl: url });
});

test('이용 조건 중간의 마침표를 제거한다', () => {
	const row = prepare({ certificates: [{ title: '자격', kind: '국가.', target: '없습니다.', validity: '유효기간 3년' }] })[0];
	assert.equal(row.condition, '국가\u00a0/ 없습니다\u00a0/ 유효기간 3년');
});

test('설치 정보와 이미지 크기 및 배포 파일을 확인한다', async () => {
	const manifest = JSON.parse(await read('manifest.webmanifest'));
	assert.equal(manifest.display, 'standalone');
	assert.equal(manifest.lang, 'ko');
	for (const key of ['name', 'short_name', 'start_url', 'scope', 'id', 'theme_color', 'background_color']) assert.ok(manifest[key]);
	assert.ok(manifest.short_name.length <= 10);
	assert.ok(manifest.icons.some(icon => icon.purpose === 'any'));
	assert.ok(manifest.icons.some(icon => icon.purpose === 'maskable'));
	for (const [path, width, height] of [...manifest.icons.map(icon => [icon.src, ...icon.sizes.split('x').map(Number)]), ['assets/apple-touch-icon.png', 180, 180], ['assets/share.png', 1200, 630]]) {
		const png = await read(path);
		assert.equal(png.readUInt32BE(16), width, path);
		assert.equal(png.readUInt32BE(20), height, path);
	}
	const workflow = String(await read('.github/workflows/pages.yml'));
	assert.match(workflow, /cp index\.html privacy\.html manifest\.webmanifest sw\.js _site\//);
	assert.match(workflow, /cp -R assets data _site\//);
	assert.match(workflow, /site-version\/\$GITHUB_SHA\/g" _site\/assets\/\*\.js _site\/sw\.js/);
});

test('서비스 워커는 범위 안의 GET만 처리하고 성공 응답만 저장한다', async () => {
	const handlers = {};
	const saved = [];
	let response = { ok: true, clone() { return this; } };
	let fail = false;
	const context = { URL, self: { registration: { scope: 'https://example.com/dev-welfare-office/' }, addEventListener: (name, fn) => { handlers[name] = fn; } }, caches: { open: async () => ({ put: async (...args) => saved.push(args), match: async () => '오프라인 자료' }), match: async () => assert.fail('다른 프로젝트의 저장분까지 찾는다') }, fetch: async (request, options) => { assert.equal(options.cache, 'no-store'); if (fail) throw Error('offline'); return response; } };
	vm.runInNewContext(String(await read('sw.js')), context);
	const run = (url, method = 'GET', mode = 'cors') => {
		let promise;
		handlers.fetch({ request: { url, method, mode }, respondWith: value => { promise = value; } });
		return promise;
	};
	assert.equal(run('https://other.com/dev-welfare-office/a'), undefined);
	assert.equal(run('https://example.com/another/a'), undefined);
	assert.equal(run('https://example.com/dev-welfare-office/a', 'POST'), undefined);
	await run('https://example.com/dev-welfare-office/a');
	assert.equal(saved.length, 1);
	response = { ok: false };
	await run('https://example.com/dev-welfare-office/b');
	assert.equal(saved.length, 1);
	fail = true;
	assert.equal(await run('https://example.com/dev-welfare-office/?tab=news', 'GET', 'navigate'), '오프라인 자료');
});

test('서비스 워커가 미리 받는 파일은 실제로 있고 화면이 부르는 주소와 같다', async () => {
	const scope = 'https://example.com/dev-welfare-office/';
	const list = vm.runInNewContext(String(await read('sw.js')) + ';shell', { URL, self: { registration: { scope }, addEventListener() {} } });
	for (const path of list.slice(1)) await read(path.replace(/\?.*/, ''));
	const cached = new Set(list.map(path => new URL(path, scope).href));
	const names = await readdir(new URL('../assets/', import.meta.url));
	const scripts = names.filter(name => name.endsWith('.js')).map(name => 'assets/' + name);
	for (const file of ['index.html', ...scripts]) {
		const code = String(await read(file));
		const base = new URL(file, scope);
		for (const [, path] of code.matchAll(/\b(?:from|import\s*\(?)\s*['"`]([^'"`]+)['"`]/g)) {
			assert.ok(path.endsWith('?v=site-version'), file + '에서 판 번호를 빠뜨렸습니다. ' + path);
		}
		for (const [, path] of code.matchAll(/['"`]([^'"`]+\?v=site-version)['"`]/g)) {
			assert.ok(cached.has(new URL(path, base).href), file + '에서 부르는 주소가 저장 목록에 없습니다. ' + path);
		}
	}
});

test('검색은 글과 자료의 내용만 찾고 필드 이름과 링크 주소는 찾지 않는다', () => {
	const news = [{ date: '2026-12-22', title: '그는 "좋다"고 했다', intro: '소개', items: [{ title: '소식', body: '본문', sources: [{ name: '출처', url: 'https://example.com' }] }] }];
	for (const word of ['sources', 'https', 'title']) assert.equal(selectNews(news, word).length, 0, word);
	assert.equal(selectNews(news, '"좋다" 출처').length, 1);
	assert.equal(select(prepare(DATA), { tab: 'all', q: 'https' }).length, 0);
});


test('첫 화면과 개인정보처리방침을 각각 저장하고 오프라인에서 구분한다', async () => {
	const handlers = {}, entries = new Map();
	let offline = false;
	const scope = 'https://example.com/dev-welfare-office/';
	const keyOf = key => typeof key === 'string' ? key : key.url;
	const cache = { put: async (key, value) => entries.set(keyOf(key), value), match: async key => entries.get(keyOf(key)) };
	const context = { URL, self: { registration: { scope }, addEventListener: (name, fn) => { handlers[name] = fn; } }, caches: { open: async () => cache }, fetch: async request => { if (offline) throw Error('offline'); return { ok: true, page: request.url, clone() { return this; } }; } };
	vm.runInNewContext(String(await read('sw.js')), context);
	const visit = url => { let result; handlers.fetch({ request: { url, method: 'GET', mode: 'navigate' }, respondWith: value => { result = value; } }); return result; };
	await visit(scope + '?tab=news'); await visit(scope + 'privacy.html');
	offline = true;
	assert.equal((await visit(scope + 'index.html?tab=events')).page, scope + '?tab=news');
	assert.equal((await visit(scope + 'privacy.html')).page, scope + 'privacy.html');
});
