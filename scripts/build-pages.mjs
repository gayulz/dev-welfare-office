import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { DATA } from '../data/resources.js';
import { SUPPORT } from '../data/support.js';
import { prepare, select, safeUrl, validNews, selectNews, stateUrl, todayKorea, validDate, supportSchedule } from '../assets/catalog.js';
import { SITE, SITE_NAME, pages, newsPage, supportPage } from './page-list.mjs';

const image = SITE + 'assets/share.png?v=2';
const newsNotice = 'AI가 자료를 모아 정리한 글입니다. 자세한 내용은 출처의 원문을 확인해 주세요.';
const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => entities[ch]);
const urlOf = path => SITE + path;
const dateFormat = new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Seoul' });
const newsDateFormat = new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long', timeZone: 'Asia/Seoul' });
const sentenceFormat = new Intl.Segmenter('ko', { granularity: 'sentence' });
const sentences = text => Array.from(sentenceFormat.segment(text), ({ segment }) => segment.trim());
const dateText = date => dateFormat.format(new Date(date));
const newsDate = date => newsDateFormat.format(new Date(date));
const time = (date, label = dateText(date)) => `<time datetime="${escape(date)}">${escape(label)}</time>`;
const latest = dates => dates.filter(validDate).sort().at(-1);
const relativeRoot = path => '../'.repeat(path.split('/').length - 1);
const paragraph = (cls, text) => text ? `<p class="${cls}">${escape(text)}</p>` : '';

function dateRange(start, end) {
	// 회차 표가 좁으면 물결표를 앞 날짜에 붙이고 뒷 날짜는 다음 줄로 넘긴다.
	return (start ? time(start) : '미발표') + (end && end !== start ? `\u00a0~ ${time(end)}` : '');
}

function description(...parts) {
	let text = '';
	for (const part of parts) {
		const next = `${text} ${part}`.replace(/\s+/g, ' ').trim();
		if ([...next].length > 160) break;
		text = next;
	}
	return text;
}

// prepare는 대표 회차를 고르므로 표에는 같은 조건에 해당하는 나머지 회차도 담는다.
function remainingRounds(row, today) {
	return (row.rounds || []).filter(round => (round.applyStart || round.applyEnd) && (!round.applyEnd || round.applyEnd >= today));
}

// 실린 일정이 하나도 없으면 빈 글자를 돌려준다. 없는 해의 일정이 있는 것처럼 제목에 쓰지 않기 위해서다.
function yearOf(rows, today) {
	const years = new Map();
	for (const row of rows) {
		const dates = [row.startDate, row.endDate, row.applyBy, row.applyStart, ...remainingRounds(row, today).flatMap(round => [round.applyStart, round.applyEnd, round.examDate, round.examEnd])];
		for (const date of new Set(dates.filter(validDate))) {
			const year = date.slice(0, 4);
			years.set(year, (years.get(year) || 0) + 1);
		}
	}
	return [...years].sort((a, b) => b[1] - a[1] || b[0].localeCompare(a[0]))[0]?.[0] || '';
}

function uniqueId(base, used) {
	let id = base;
	for (let suffix = 2; used.has(id); suffix++) id = `${base}-${suffix}`;
	used.add(id);
	return id;
}

function anchors(rows) {
	const used = new Set(['main', 'top', 'drawers-title']);
	return new Map(rows.map(row => {
		const base = row.title.normalize().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '') || '자료';
		return [row, uniqueId(base, used)];
	}));
}

function answer(page, today) {
	const { rows, name, tab } = page;
	const date = dateText(today);
	if (!rows.length) return [`${date} 기준으로 지금 안내할 ${name} 자료가 없습니다.`, '새 공고를 확인하면 올립니다.'];
	const label = tab === 'learning' && !page.sub ? '무료 학습 자료' : name;
	const count = `${date} 기준으로 ${label} ${rows.length}건을 안내합니다.`;
	if (tab === 'events') {
		const closest = rows.filter(row => validDate(row.applyBy) && row.applyBy >= today).sort((a, b) => a.applyBy.localeCompare(b.applyBy))[0];
		return closest ? [count, `접수 마감이 가장 가까운 것은 ${dateText(closest.applyBy)}에 접수를 마치는 ${closest.title}입니다.`] : [count];
	}
	if (tab === 'benefits') {
		const open = rows.filter(row => row.schedule.startsWith('모집 중') || row.schedule === '오늘 모집 마감').length;
		return open ? [count, `모집 기간이 정해진 지원 가운데 지금 모집 중인 것은 ${open}건입니다.`] : [count];
	}
	if (tab === 'learning') {
		const free = rows.filter(row => row.free).length;
		return [count, free === rows.length ? '모두 무료입니다.' : `이 가운데 ${free}건은 전부 무료이고 ${rows.length - free}건은 일부만 무료입니다.`];
	}
	const rounds = rows.flatMap(row => remainingRounds(row, today).map(round => ({ row, round })));
	if (!rounds.length) return [count, '응시 일정은 각 공식 페이지에서 확인해야 합니다.'];
	const open = rows.filter(row => row.roundOpen).length;
	const next = rounds.filter(({ round }) => round.applyStart > today).sort((a, b) => a.round.applyStart.localeCompare(b.round.applyStart))[0];
	const result = [count];
	if (open) result.push(`접수 일정이 발표된 시험 가운데 지금 접수 중인 것은 ${open}건입니다.`);
	if (next) result.push(`다음 접수가 가장 빠른 시험은 ${dateText(next.round.applyStart)}에 접수를 시작하는 ${next.row.title}${next.round.name ? ` ${next.round.name}` : ''}입니다.`);
	return result;
}

function facts(values) {
	const fields = values.filter(([, value]) => value);
	return fields.length ? `<dl class="facts">${fields.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join('')}</dl>` : '';
}

function resourceFacts(row, rounds) {
	const cost = escape(row.cost);
	switch (row.group) {
		case 'benefits': {
			const period = row.applyStart ? (row.applyBy ? dateRange(row.applyStart, row.applyBy) : `${time(row.applyStart)}부터`) : row.applyBy ? `${time(row.applyBy)}까지` : '';
			return facts([['지원 대상', escape(row.target)], ['모집 기간', period], ['비용', cost]]);
		}
		case 'events': {
			const schedule = row.startDate || row.endDate ? dateRange(row.startDate, row.endDate) : escape(row.applyBy && row.schedule.includes('마감') ? '일정 미발표' : row.schedule);
			return facts([['접수 마감', row.applyBy && time(row.applyBy)], ['일정', schedule], ['장소', escape(row.place)], ['비용', cost]]);
		}
		case 'learning':
			return facts([['분야', escape(row.field)], ['언어', escape(row.language)], ['난이도', escape(row.level)], ['비용', cost]]);
		case 'certificates':
			return facts([['종류', escape(row.kind)], ['응시 조건', escape(row.target)], ['응시료', cost], ['유효기간', escape(row.validity)], ['접수 일정', !rounds.length && '다음 일정 미발표']]);
	}
}

function roundsTable(rounds) {
	if (!rounds.length) return '';
	return `<div class="rounds"><table>
		<caption>접수와 시험 일정</caption>
		<thead><tr><th scope="col">회차</th><th scope="col">접수</th><th scope="col">시험</th></tr></thead>
		<tbody>${rounds.map(round => `<tr><th scope="row">${escape(round.name || '미발표')}</th><td>${dateRange(round.applyStart, round.applyEnd)}</td><td>${dateRange(round.examDate, round.examEnd)}</td></tr>`).join('\n')}</tbody>
	</table></div>`;
}

function officialLink(url, title) {
	const href = safeUrl(url);
	const arrow = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 18 19 5M7 5h12v12"/></svg>';
	return href ? `<a class="button" target="_blank" rel="noopener noreferrer" href="${escape(href)}" aria-label="${escape(title)} 공식 링크 (새 창)"><span>공식 링크</span>${arrow}</a>` : '공식 링크 확인 필요';
}

function entry(row, id, today, heading) {
	const rounds = remainingRounds(row, today);
	return `<section class="entry" id="${escape(id)}" data-kind="${row.group}">
		<${heading}>${escape(row.title)}</${heading}>
		${paragraph('provider', row.provider)}
		${paragraph('summary', row.summary)}
		${resourceFacts(row, rounds)}
		${roundsTable(rounds)}
		${paragraph('note', row.note)}
		<p class="source">${officialLink(row.url, row.title)}${validDate(row.checkedAt) ? `<span class="checked">확인일 ${time(row.checkedAt, row.checked)}</span>` : ''}</p>
	</section>`;
}

function brief(row, href) {
	return `<li><a href="${escape(href)}">${escape(row.title)}</a><span class="meta">${row.schedule ? `<span class="when">${escape(row.schedule)}</span>` : ''}${row.cost ? `<span class="price">${escape(row.cost)}</span>` : ''}</span>${row.summary ? `<p>${escape(row.summary)}</p>` : ''}</li>`;
}

function collectionBody(page, plan, today) {
	const items = [];
	const listed = new Set();
	const rendered = new Set();
	const reserved = new Set(page.anchors.values());
	const addEntry = (row, target, heading) => {
		let id = target.anchors.get(row);
		if (target === page) {
			if (rendered.has(row)) id = uniqueId(id, reserved);
			rendered.add(row);
		}
		const hash = '#' + encodeURIComponent(id);
		if (!listed.has(row)) {
			listed.add(row);
			items.push({ name: row.title, url: urlOf(target.path) + hash });
		}
		return target === page ? entry(row, id, today, heading) : brief(row, target.path.slice(page.path.length) + hash);
	};
	const detailed = (rows, heading) => `<div class="entries">${rows.map(row => addEntry(row, page, heading)).join('\n')}</div>`;
	if (!page.rows.length) return { html: '', items };
	if (page.sub) return { html: detailed(page.rows, 'h2'), items };
	const groups = new Map();
	for (const row of page.rows) {
		for (const sub of row.subs.length ? row.subs : [page.name]) {
			if (!groups.has(sub)) groups.set(sub, []);
			groups.get(sub).push(row);
		}
	}
	const children = new Map(plan.filter(item => item.tab === page.tab && item.sub).map(item => [item.sub, item]));
	const order = new Set([...children.keys(), ...groups.keys()]);
	const html = [...order].filter(sub => groups.has(sub)).map(sub => {
		const rows = groups.get(sub);
		const child = children.get(sub);
		const name = child?.name || (page.tab === 'certificates' && sub === '민간' ? '민간 자격증' : sub);
		const heading = child ? `<a href="${escape(child.path.slice(page.path.length))}">${escape(name)}</a>` : escape(name);
		const contents = child ? `<ul class="brief">${rows.map(row => addEntry(row, child)).join('\n')}</ul>` : detailed(rows, 'h3');
		return `<section class="group"><h2>${heading} <span class="count">${rows.length}건</span></h2>${contents}</section>`;
	}).join('\n');
	return { html, items };
}

function collectionSchema(page, items, text, modified) {
	return {
		'@type': 'CollectionPage', url: urlOf(page.path), name: page.heading, description: text,
		isPartOf: { '@id': SITE + '#website' }, dateModified: modified,
		mainEntity: {
			'@type': 'ItemList', numberOfItems: items.length,
			itemListElement: items.map((item, index) => ({ '@type': 'ListItem', position: index + 1, ...item }))
		}
	};
}

function breadcrumbs(page, parent) {
	return [{ name: SITE_NAME, path: '' }, ...(parent ? [parent] : []), page];
}

function breadcrumbSchema(crumbs) {
	return {
		'@type': 'BreadcrumbList',
		itemListElement: crumbs.map((crumb, index) => ({ '@type': 'ListItem', position: index + 1, name: crumb.name, item: urlOf(crumb.path) }))
	};
}

function prefix(block, root) {
	return block.replace(/(\shref\s*=\s*)(["'])(.*?)\2/gi, (match, attr, quote, href) =>
		/^(?:[a-z][a-z0-9+.-]*:|[\/#]|$)/i.test(href.trim()) ? match : `${attr}${quote}${root}${href}${quote}`);
}

export function staticFooter(footer, root) {
	const links = footer.replace(/<button\b[^>]*>[\s\S]*?<\/button\s*>/gi, '')
		.replace(/<a\b[^>]*\shref\s*=\s*(["'])privacy\.html\1[^>]*>[\s\S]*?<\/a>/i, '$&\n\t\t\t<a class="text-link" href="about.html">혜택서랍 소개</a>');
	return prefix(links, root);
}

function layout(page, meta, contents, chrome) {
	const root = relativeRoot(page.path);
	const title = page.title + ' | ' + SITE_NAME;
	const canonical = urlOf(page.path);
	const crumbs = breadcrumbs(page, meta.parent);
	const crumbLinks = crumbs.map((crumb, index) => `<li>${index === crumbs.length - 1 ? `<span aria-current="page">${escape(crumb.name)}</span>` : `<a href="${escape(root + crumb.path)}">${escape(crumb.name)}</a>`}</li>`).join('');
	const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': [meta.schema, breadcrumbSchema(crumbs)] }).replaceAll('<', '\\u003c');
	return `<!doctype html>
<html lang="ko">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<meta name="text-scale" content="scale">
	<title>${escape(title)}</title>
	<meta name="description" content="${escape(meta.description)}">
	<link rel="canonical" href="${escape(canonical)}">
	<meta property="og:type" content="${meta.type || 'website'}">
	<meta property="og:title" content="${escape(title)}">
	<meta property="og:description" content="${escape(meta.description)}">
	<meta property="og:url" content="${escape(canonical)}">
	<meta property="og:image" content="${escape(image)}">
	<meta property="og:image:width" content="1200">
	<meta property="og:image:height" content="630">
	<meta property="og:locale" content="ko_KR">
	<meta property="og:site_name" content="${SITE_NAME}">
	<meta name="twitter:card" content="summary_large_image">
	<meta name="theme-color" content="#ffd05a">
	<link rel="apple-touch-icon" href="${root}assets/apple-touch-icon.png">
	<link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml">
	<link rel="stylesheet" href="${root}assets/style.css?v=site-version">
	<link rel="stylesheet" href="${root}assets/pages.css?v=site-version">
	<link rel="alternate" type="application/rss+xml" title="개발자 뉴스" href="${root}feed.xml">
	<script type="application/ld+json">${json}</script>
</head>
<body id="top">
	<a class="skip" href="#main">본문 바로가기</a>
	<div class="page landing">
		<nav class="crumbs" aria-label="현재 위치"><ol>${crumbLinks}</ol></nav>
		<main id="main">
			${contents}
		</main>
		${prefix(chrome.drawers, root)}
		${staticFooter(chrome.footer, root)}
	</div>
</body>
</html>
`;
}

function story(item) {
	const topic = ['보안', '도구와 서비스', '기술 블로그'].includes(item.kind) ? item.kind : '일반 소식';
	const sources = item.sources.map(source => `<a class="text-link" target="_blank" rel="noopener noreferrer" href="${escape(safeUrl(source.url))}">${escape(source.name)} 원문</a>`).join(' ');
	return `<section class="story">
		<p class="topic">${topic}</p><h2>${escape(item.title)}</h2><p>${escape(item.body)}</p>
		${facts([['해당하는 경우', escape(item.who)], ['할 일', escape(item.action)]])}
		${sources ? `<p class="sources">${sources}</p>` : ''}
	</section>`;
}

function newsArticle(post, posts, index, chrome) {
	const page = { path: `news/${post.date}/`, name: dateText(post.date), title: `${post.title} (${post.date})`, heading: post.title };
	const organization = { '@type': 'Organization', '@id': SITE + '#site', name: SITE_NAME };
	const schema = {
		'@type': 'NewsArticle', url: urlOf(page.path), headline: post.title, description: post.intro,
		datePublished: post.date, image, inLanguage: 'ko-KR', author: organization, publisher: organization
	};
	const older = posts[index + 1];
	const newer = posts[index - 1];
	const pager = older || newer ? `<nav class="pager" aria-label="다른 날짜 글">${older ? `<a rel="prev" href="../${older.date}/">이전 글</a>` : ''}${newer ? `<a rel="next" href="../${newer.date}/">다음 글</a>` : ''}</nav>` : '';
	const contents = `<div class="landing-head">
		<h1>${escape(post.title)}</h1>
		<p class="byline">${time(post.date, newsDate(post.date))}<br>${newsNotice}</p>
		${paragraph('about', post.intro)}
	</div>
	${post.items.map(story).join('\n')}
	${pager}`;
	const meta = { description: description(`${dateText(post.date)} 개발자 뉴스입니다.`, ...sentences(post.intro), ...post.items.map(item => item.title)), type: 'article', parent: newsPage, schema };
	return layout(page, meta, contents, chrome);
}

// 좁은 화면에서 행을 다시 배치해도 표로 읽히도록 역할을 직접 적는다. 첫 화면은 assets/support.js가 같은 모양으로 그린다.
function supportTable({ name, versions }) {
	return `<div class="support-frame"><table class="support-table" role="table" aria-label="${escape(name)} 버전별 지원 종료 일정">
		<thead role="rowgroup"><tr role="row">${['버전', '끝나는 날', '상태'].map(label => `<th scope="col" role="columnheader">${label}</th>`).join('')}</tr></thead>
		<tbody role="rowgroup">${versions.map(version => `<tr role="row"><th scope="row" role="rowheader">${escape(version.name)}</th><td role="cell">${escape(version.label)}</td><td role="cell"><span class="support-status" data-status="${version.status}">${version.status}</span></td></tr>`).join('\n')}</tbody>
	</table></div>`;
}

function supportArticle(support, today, chrome) {
	const { products, nextText } = supportSchedule(support, today);
	const answer = `${dateText(today)} 기준으로 ${nextText ? `다음 종료는 ${nextText}입니다.` : '안내할 다음 종료 일정이 없습니다.'}`;
	const sections = products.map(product => `<section class="entry">
		<h2>${escape(product.name)}</h2>
		${paragraph('summary', product.basis)}
		${supportTable(product)}
		<p class="source">${officialLink(product.url, product.name)}<span class="checked">확인일 ${time(support.checkedAt)}</span></p>
	</section>`);
	const contents = `<div class="landing-head">
		<h1>${escape(supportPage.heading)}</h1>
		${paragraph('answer', answer)}
		${paragraph('about', supportPage.about)}
	</div>
	<div class="entries">${sections.join('\n')}</div>`;
	const schema = {
		'@type': 'WebPage', url: urlOf(supportPage.path), name: supportPage.heading, description: `${answer} ${supportPage.about}`,
		isPartOf: { '@id': SITE + '#website' }, dateModified: support.checkedAt
	};
	return layout(supportPage, { description: description(answer, ...sentences(supportPage.about)), parent: newsPage, schema }, contents, chrome);
}

function newsList(posts, chrome) {
	const text = posts.length ? `날짜별로 정리한 개발자 뉴스는 ${posts.length}편입니다.` : '아직 올라온 개발자 뉴스가 없습니다.';
	const items = posts.map(post => ({ name: post.title, url: urlOf(`news/${post.date}/`) }));
	const contents = `<div class="landing-head">
		<h1>${newsPage.heading}</h1>${paragraph('answer', text)}${paragraph('about', newsPage.about)}
		<a class="button" href="${supportPage.path.slice(newsPage.path.length)}"><span>${supportPage.name} 보기</span></a>
	</div>
	<ul class="posts">${posts.map(post => `<li><a href="${post.date}/">${escape(post.title)}</a>${time(post.date, newsDate(post.date))}<p>${escape(post.intro)}</p></li>`).join('\n')}</ul>`;
	return layout(newsPage, { description: description(...sentences(newsPage.about), text), schema: collectionSchema(newsPage, items, `${text} ${newsPage.about}`, posts[0]?.date) }, contents, chrome);
}

function sitemap(entries) {
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.map(({ path, modified }) => `<url><loc>${escape(urlOf(path))}</loc>${modified ? `<lastmod>${modified}</lastmod>` : ''}</url>`).join('\n')}\n</urlset>\n`;
}

// 사이트맵에서 추가되거나 빠진 줄과 확인일이 달라진 줄의 주소를 한 번씩 알린다.
export function changedUrls(previous, current) {
	const lines = xml => new Set(xml.split(/\r?\n/).map(line => line.trim()).filter(line => /^<url>.*<\/url>$/.test(line)));
	const before = lines(previous), after = lines(current);
	const changed = [...after].filter(line => !before.has(line)).concat([...before].filter(line => !after.has(line)));
	const urls = changed.map(line => safeUrl(line.match(/<loc>(.*?)<\/loc>/)?.[1].replaceAll('&amp;', '&')));
	return [...new Set(urls.filter(url => url.startsWith(SITE)))];
}

const markdown = value => value.replace(/\s+/g, ' ').replace(/[\\\[\]`*_<>]/g, '\\$&');
function llms(plan, posts, support) {
	return `# ${SITE_NAME}

> 개발자를 위한 복지 지원, 행사와 대회, 무료 학습 자료, 자격증, 날짜별 개발자 뉴스를 모은 자료실입니다.

자료는 공식 페이지에서 확인하고 확인일을 적습니다. 신청하기 전에 공식 페이지에서 비용과 조건을 다시 확인해 주세요. 개인이 운영하며 정부 기관과 관계가 없습니다.

## 분류별 자료

${plan.map(page => `- [${markdown(page.heading)}](${urlOf(page.path)}): ${page.rows.length}건${page.modified ? `, 확인일 ${page.modified}` : ''}. ${page.about}`).join('\n')}

## 지원 종료 일정

- [${markdown(supportPage.heading)}](${urlOf(supportPage.path)}): 확인일 ${support.checkedAt}. ${supportPage.about}

## 최근 개발자 뉴스

- [날짜별 뉴스 목록](${urlOf(newsPage.path)})
${posts.slice(0, 10).map(post => `- [${markdown(post.title)}](${urlOf(`news/${post.date}/`)}): ${post.date}. ${markdown(post.intro)}`).join('\n')}
`;
}

function feed(posts) {
	return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
	<channel>
		<title>${SITE_NAME} 개발자 뉴스</title>
		<link>${urlOf(newsPage.path)}</link>
		<description>${escape(newsPage.about)}</description>
		<language>ko-KR</language>
		<atom:link href="${urlOf('feed.xml')}" rel="self" type="application/rss+xml"/>
		${posts.slice(0, 30).map(post => `<item>
			<title>${escape(post.title)}</title>
			<link>${urlOf(`news/${post.date}/`)}</link>
			<guid isPermaLink="true">${urlOf(`news/${post.date}/`)}</guid>
			<pubDate>${new Date(post.date + 'T00:00:00+09:00').toUTCString()}</pubDate>
			<description>${escape([post.intro, ...post.items.map(item => item.title)].join(' / '))}</description>
		</item>`).join('\n')}
	</channel>
</rss>
`;
}

export function build({ data = DATA, news = JSON.parse(readFileSync(new URL('../data/news.json', import.meta.url), 'utf8')), support = SUPPORT, today = todayKorea(), out }) {
	if (!validDate(today)) throw new Error('기준일 형식이 올바르지 않습니다.');
	if (!validNews(news)) throw new Error('뉴스 형식이 올바르지 않습니다.');
	const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
	const drawers = index.match(/<nav class="drawers"[^>]*>[\s\S]*?<\/nav>/)?.[0];
	const footer = index.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/)?.[0];
	if (!drawers || !footer) throw new Error('첫 화면의 분류 링크 또는 각주를 찾을 수 없습니다.');
	const chrome = { drawers, footer };
	const rows = prepare(data, today);
	const posts = selectNews(news, '');
	const plan = pages.map(page => {
		const chosen = select(rows, page);
		return { ...page, title: page.title.replace('{year}', yearOf(chosen, today)).trimStart(), rows: chosen, anchors: anchors(chosen), modified: latest(chosen.map(row => row.checkedAt)) };
	});
	const write = (path, contents) => {
		const file = join(out, path);
		mkdirSync(dirname(file), { recursive: true });
		writeFileSync(file, contents, 'utf8');
	};
	for (const page of plan) {
		const answers = answer(page, today);
		const text = answers.join(' ');
		const { html, items } = collectionBody(page, plan, today);
		const parent = page.sub ? plan.find(item => item.tab === page.tab && !item.sub) : undefined;
		const toc = page.sub && page.rows.length >= 6
			? `<details class="toc"><summary>목록에서 바로 찾기 (${page.rows.length})</summary><ul>${page.rows.map(row => `<li><a href="#${encodeURIComponent(page.anchors.get(row))}">${escape(row.title)}</a></li>`).join('\n')}</ul></details>`
			: '';
		const contents = `<div class="landing-head">
			<h1>${escape(page.heading)}</h1>
			${paragraph('answer', text)}
			${paragraph('about', page.about)}
			<a class="button" href="${escape(relativeRoot(page.path) + stateUrl(page))}"><span>검색하고 관심 저장하기</span></a>
		</div>
		${toc}
		${html}`;
		const meta = { description: description(...sentences(page.about), ...answers), schema: collectionSchema(page, items, `${text} ${page.about}`, page.modified), parent };
		write(page.path + 'index.html', layout(page, meta, contents, chrome));
	}
	write(newsPage.path + 'index.html', newsList(posts, chrome));
	write(supportPage.path + 'index.html', supportArticle(support, today, chrome));
	posts.forEach((post, index) => write(`news/${post.date}/index.html`, newsArticle(post, posts, index, chrome)));
	write('sitemap.xml', sitemap([
		{ path: '', modified: latest([...rows.map(row => row.checkedAt), ...posts.map(post => post.date)]) },
		{ path: 'about.html' }, ...plan.filter(page => page.rows.length), { path: 'news/', modified: posts[0]?.date },
		{ path: supportPage.path, modified: support.checkedAt },
		...posts.map(post => ({ path: `news/${post.date}/`, modified: post.date }))
	]));
	write('llms.txt', llms(plan, posts, support));
	write('feed.xml', feed(posts));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
	if (!process.argv[2]) throw new Error('사용법: node scripts/build-pages.mjs <출력 폴더>');
	build({ out: process.argv[2] });
}
