import { searchTerms, stateUrl, supportKinds } from '../assets/catalog.js';
import { selectSupport, shownVersion, supportSchedule, versionLine } from '../assets/support-data.js';
import { SITE, newsPage, supportPage, supportProductPage } from './page-list.mjs';

function summary(product) {
	const version = shownVersion(product);
	return version ? versionLine(version) : '종료일 미발표';
}

function productAnswer(product, date) {
	const { name, current, next } = product;
	const start = `${date} 기준으로 ${name}`;
	if (!current.length) {
		const last = shownVersion(product);
		const scope = product.past.some(version => !version.end) ? '종료일이 공개된 버전 중 ' : '';
		return `${start}의 ${scope}마지막으로 지원이 끝난 버전은 ${last.name}이며 종료일은 ${last.label}입니다. 지원 중인 버전은 없습니다.`;
	}
	const active = current.filter(version => version.status !== '확인 필요');
	if (!active.length) return `${start}의 최소 보장 기간이 지나 현재 지원 여부를 확인해야 합니다.`;
	const versions = active.map(version => version.name).join(', ');
	if (!next) return `${start}의 지원 중인 버전은 ${versions}입니다. 종료일은 아직 발표되지 않았습니다.`;
	const sameDate = active.filter(version => version.end === next.end && version.atLeast === next.atLeast);
	const names = sameDate.map(version => version.name).join(' 및 ');
	const first = next.atLeast
		? `${names} 버전은 ${next.label} 지원이 보장됩니다.`
		: `${names} 버전의 지원이 ${next.label}에 가장 먼저 끝납니다.`;
	return `${start} ${first} 지원 중인 버전은 ${versions}입니다.`;
}

const literal = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// 이름에 점이나 공백이 있는 버전도 한 덩어리로 보이게 한다. 긴 이름부터 찾아 3.5.x 안의 3.5를 따로 감싸지 않는다.
function versionText(products, escape) {
	const names = new Set(products.flatMap(product => product.versions.map(version => version.name)));
	const labels = [...names].filter(name => /[^\p{L}\p{N}]/u.test(name)).sort((a, b) => b.length - a.length);
	if (!labels.length) return escape;
	const pattern = labels.map(name => literal(escape(name))).join('|');
	const versions = new RegExp(`(?<![\\w.])(?:${pattern})(?!\\w|\\.\\w)`, 'gu');
	return text => escape(text).replace(versions, '<span class="support-version">$&</span>');
}

// 제품 이름의 점과 괄호는 글자 그대로 찾고, 이름 뒤에 붙은 조사도 허용한다.
function relatedNews(name, posts) {
	const word = new RegExp(`(?<![\\p{L}\\p{N}_])${literal(name.normalize())}(?:은|는|이|가|을|를|의|와|과|에|에서|로|으로|도|만)?(?![\\p{L}\\p{N}_])`, 'iu');
	return posts.filter(post => word.test(post.text)).slice(0, 5);
}

// 좁은 화면에서 행을 다시 배치해도 표로 읽히도록 역할을 직접 적는다.
function versionTable(name, heading, versions, ids, escape) {
	if (!versions.length) return '';
	const rows = versions.map(version => `<tr id="${escape(ids.get(version))}" role="row">
		<th scope="row" role="rowheader">${escape(version.name)}</th>
		<td role="cell">${escape(version.label)}</td>
		<td role="cell"><span class="support-status" data-status="${escape(version.status)}">${escape(version.status)}</span></td>
	</tr>`);
	return `<h2>${heading}</h2>
	<div class="support-frame"><table class="support-table" role="table" aria-label="${escape(name)} ${heading}">
		<thead role="rowgroup"><tr role="row">${['버전', '끝나는 날', '상태'].map(label => `<th scope="col" role="columnheader">${label}</th>`).join('')}</tr></thead>
		<tbody role="rowgroup">${rows.join('\n')}</tbody>
	</table></div>`;
}

export function supportPages({ support, today, posts, chrome }, tools) {
	const { anchors, collectionSchema, dateText, description, escape, latest, layout, paragraph, relativeRoot, source, time, urlOf } = tools;
	const schedule = supportSchedule(support, today);
	const products = selectSupport(schedule.products);
	const date = dateText(today);
	const display = versionText(products, escape);
	const pages = new Map();
	for (const product of products) {
		if (product.versions.some(version => version.end)) pages.set(product, supportProductPage(product));
	}
	const news = posts.map(({ date, title, intro, items }) => ({
		date, title,
		text: [title, intro, ...items.flatMap(item => [item.title, item.body, item.who, item.action, ...item.sources.map(s => s.name)])].join('\n').normalize()
	}));

	const search = stateUrl({ tab: 'news', view: 'support' });
	function head(page, answer, query = '') {
		const href = relativeRoot(page.path) + search + (query ? '&q=' + encodeURIComponent(query) : '');
		return `<div class="landing-head">
			<h1>${display(page.heading)}</h1>
			<p class="answer">${display(answer)}</p>
			${paragraph('about', page.about)}
			<a class="button" href="${escape(href)}"><span>앱에서 검색하기</span></a>
		</div>`;
	}

	const list = (heading, rows, cls = 'brief') => rows.length
		? `<section class="group"><h2>${escape(heading)}</h2><ul class="${cls}">${rows.join('\n')}</ul></section>`
		: '';
	const items = [];
	function indexRow(product) {
		const { name, slug, basis } = product;
		const page = pages.get(product);
		const line = `<span class="when">${display(summary(product))}</span>`;
		if (page) {
			items.push({ name, url: urlOf(page.path) });
			return `<li><a href="${escape(page.path.slice(supportPage.path.length))}">${display(name)}</a>${line}</li>`;
		}
		const id = `product-${slug}`;
		items.push({ name, url: `${urlOf(supportPage.path)}#${encodeURIComponent(id)}` });
		return `<li id="${escape(id)}"><strong>${display(name)}</strong>${line}${paragraph('summary', basis)}${source(product, name)}</li>`;
	}

	const groups = supportKinds.map(kind => list(kind, products.filter(product => product.kind === kind).map(indexRow), 'brief support-list'));
	const summaryText = `${products.length}개 제품의 지원 기준과 버전별 일정입니다.`;
	const index = {
		...supportPage, modified: latest(products.map(product => product.checkedAt)),
		summary: summaryText, about: `${summaryText} ${supportPage.about}`
	};
	const answer = `${date} 기준으로 ${schedule.nextText ? `다음 종료는 ${schedule.nextText}입니다.` : '안내할 다음 종료 일정이 없습니다.'}`;
	const contents = `${head(index, answer)}\n${groups.join('\n')}`;
	const schema = collectionSchema(index, items, `${answer} ${index.about}`, index.modified);
	const meta = { description: description(index.summary, answer, supportPage.about), parent: newsPage, schema };
	const plan = [{ ...index, html: layout(index, meta, contents, chrome) }];

	for (const [product, page] of pages) {
		const { name, basis, versions, current, past, kind } = product;
		const answer = productAnswer(product, date);
		// 지원 상태가 바뀌어도 공유한 행 주소는 그대로 쓰도록 표를 나누기 전에 정한다.
		const ids = anchors(versions, version => 'v' + version.name.replace(/\.x$/i, ''));
		const heading = current.some(version => version.status === '확인 필요') ? '지원 상태 확인' : '지원 중인 버전';
		const stories = relatedNews(name, news).map(post => `<li><a href="../../${post.date}/">${display(post.title)}</a><span class="when">${time(post.date)}</span></li>`);
		const firstWord = searchTerms(name)[0];
		const priority = item => searchTerms(item.name)[0] === firstWord ? 0 : 1;
		const others = [...pages.keys()].filter(item => item !== product && item.kind === kind)
			.sort((a, b) => priority(a) - priority(b))
			.map(item => `<li><a class="text-link" href="../${escape(item.slug)}/">${display(item.name)}</a></li>`);
		const contents = `${head(page, answer, name)}
		<div class="entries"><section class="entry">
			${paragraph('summary', basis)}
			${versionTable(name, heading, current, ids, escape)}
			${versionTable(name, '지난 버전', past, ids, escape)}
			${source(product, name)}
		</section></div>
		${list('이 제품이 나온 개발자 뉴스', stories)}
		${list(`다른 ${kind}`, others, 'support-links')}`;
		const schema = {
			'@type': 'WebPage', url: urlOf(page.path), name: page.heading, description: `${answer} ${basis}`,
			isPartOf: { '@id': SITE + '#website' }, dateModified: page.modified
		};
		const meta = { description: description(answer, basis) || page.heading, parent: [newsPage, supportPage], schema };
		plan.push({ ...page, summary: summary(product), html: layout(page, meta, contents, chrome) });
	}
	return plan;
}
