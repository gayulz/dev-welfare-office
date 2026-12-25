// 지원 종료 일정의 상태, 날짜 글, 검색과 정렬. 화면을 만지지 않는 순수 함수만 두어 첫 화면과 정적 페이지가 함께 쓴다.
import { dateText, searchTerms, todayKorea } from './catalog.js?v=site-version';

const SOON_DAYS = 90;
// 달까지만 나온 값은 그 달이 끝날 때까지 지원 중이다. 다음 달의 0일은 이번 달의 마지막 날이다.
const lastDay = ({ end, precision }) => precision === 'month' ? new Date(Date.UTC(...end.split('-').map(Number), 0)).toISOString().slice(0, 10) : end;

// 끝나는 날 당일까지는 지원 중이다. 날짜가 없으면 ended 표시만으로 가른다.
export function supportStatus(version, today) {
	if (!version.end) return version.ended ? '지원 종료' : '지원 중';
	const last = lastDay(version);
	// atLeast는 최소 보장 시점이라, 지난 뒤에는 끝났는지 알 수 없다.
	if (version.atLeast) return last < today ? '확인 필요' : '지원 중';
	if (last < today) return '지원 종료';
	return Date.parse(last) - Date.parse(today) <= SOON_DAYS * 86400000 ? '곧 종료' : '지원 중';
}

export function supportDate({ end, atLeast, ended }) {
	if (!end) return ended ? '날짜 미발표' : '종료일 미발표';
	const [year, month, day] = end.split('-').map(Number);
	const text = `${year}년 ${month}월${day ? ` ${day}일` : ''}`;
	return atLeast ? `최소 ${text}까지` : text;
}

// 지원 중인 버전 가운데 가장 먼저 끝나는 것. 확정 날짜가 없으면 남은 최소 보장, 그것도 없으면 null이다.
function soonest(versions) {
	const first = list => list.sort((a, b) => lastDay(a).localeCompare(lastDay(b)))[0];
	return first(versions.filter(version => version.end && !version.atLeast))
		|| first(versions.filter(version => version.atLeast && version.status !== '확인 필요'))
		|| null;
}

const listFormat = new Intl.ListFormat('ko', { type: 'conjunction' });

export function supportSchedule(data, today = todayKorea()) {
	const products = data.products.map(product => {
		const versions = product.versions.map(version => ({ ...version, label: supportDate(version), status: supportStatus(version, today) }));
		const current = versions.filter(version => version.status !== '지원 종료');
		const past = versions.filter(version => version.status === '지원 종료');
		return { ...product, versions, current, past, next: soonest(current), checked: dateText(product.checkedAt) };
	});
	// 달마다 새 버전이 나오는 제품(rolling)은 '다음 종료' 한 줄을 늘 차지해 여기서만 뺀다.
	const coming = products.filter(product => !product.rolling).flatMap(product => product.current
		.filter(version => version.end && !version.atLeast)
		.map(version => ({ title: `${product.name} ${version.name}`, label: version.label, last: lastDay(version) })));
	const first = coming.map(version => version.last).sort()[0];
	const next = coming.filter(version => version.last === first);
	// 같은 날 끝나는 버전은 모두 쓴다. 달까지만 나온 값이 섞이면 표기가 달라 나눠 잇는다.
	const nextText = [...new Set(next.map(version => version.label))].map(label => `${listFormat.format(next.filter(version => version.label === label).map(version => version.title))}, ${label}`).join(' / ');
	return { products, nextText };
}

// 접힌 줄에 적을 버전. 검색한 버전이 있으면 그 가운데에서 고른다.
// 지원 중인 것이 없으면 가장 늦게 끝난 것을 적는다. 버전이 하나도 없으면 null이다.
export function shownVersion({ versions, matched = [] }) {
	const hits = versions.filter(version => matched.includes(version.name));
	const list = hits.length ? hits : versions;
	const current = list.filter(version => version.status !== '지원 종료');
	return soonest(current) || current[0] || [...list].sort((a, b) => (b.end || '').localeCompare(a.end || ''))[0] || null;
}

// 접힌 줄의 둘째 줄. 최소 보장과 미발표는 끝난다고 단정하지 않는다.
// 숫자 버전이 연도와 붙어 읽히지 않게 이름 뒤에 '버전'을 둔다. 화면이 이름만 굵게 쓰므로 글은 늘 버전 이름으로 시작한다.
export function versionLine({ name, end, atLeast, ended, label, status }, searched = false) {
	if (!end && ended) return `${name} 버전 지원 종료, ${label}`;
	// 검색한 버전은 딱지가 없는 '지원 중'도 상태를 글로 적는다.
	const state = searched && status === '지원 중' ? '지원 중, ' : '';
	return `${name} 버전 ${state}${label}${end && !atLeast ? ' 종료' : ''}`;
}

const squash = text => String(text).normalize().toLowerCase().replace(/\s+/g, '');
const names = product => [product.name, ...(product.aliases || [])].map(squash);
// 제품 낱말은 이름, 별칭, 만든 곳에서 찾는다. 낱말에는 공백이 없어, 값 사이를 공백으로 떼면 두 값에 걸쳐 맞지 않는다.
const haystack = product => [...names(product), squash(product.provider || '')].join(' ');

// 영문 세 글자 이하는 낱말 중간에서 맞추지 않는다. 'AI'가 Rails, JetBrains, 23ai에 걸려서다.
// 이름과 별칭에서는 낱말의 처음이거나, 영문자 뒤에서 대문자로 시작해 낱말이 끝나는 자리만 맞는다(MongoDB의 DB, MySQL의 SQL, CentOS의 OS).
// 끝자리에 대문자를 요구해 django와 mongo의 go는 빠진다. 만든 곳은 낱말 전체가 같아야 한다.
function hasWord(product, term) {
	if (!/^[a-z]{1,3}$/.test(term)) return haystack(product).includes(term);
	// term은 영문자뿐이라 정규식에 그대로 넣는다.
	const head = new RegExp(`(?<![a-z0-9])${term}`, 'i');
	const tail = new RegExp(`(?<=[a-z])${term}(?![a-z0-9])`, 'gi');
	return [product.name, ...(product.aliases || [])].some(text => head.test(text) || (text.match(tail) || []).some(found => /^[A-Z]/.test(found)))
		|| (product.provider || '').toLowerCase().split(/[^a-z0-9]+/).includes(term);
}

// 점으로 나눈 자리를 앞에서부터 비교한다. 4.0.x, 19c처럼 글자가 섞인 이름은 숫자 부분만 본다.
function hasNumber(name, wanted) {
	const parts = name.match(/\d+(\.\d+)*/)?.[0].split('.') || [];
	return wanted.split('.').filter(Boolean).every((part, index) => parts[index] === part);
}

function parseQuery(query, products) {
	const words = [];
	const versions = [];
	for (const term of searchTerms(query)) {
		if (/^[\d.]*\d[\d.]*$/.test(term)) {
			versions.push(term);
			continue;
		}
		if (products.some(product => hasWord(product, term))) {
			words.push(term);
			continue;
		}
		// 맞는 제품이 없는 낱말만 글자와 숫자로 나눈다. 자바17, node20은 뒤의 숫자가, 19c, 23H2, 4.0.x는 앞의 숫자가 버전이다.
		const glued = term.match(/^(\D+?)(\d+(\.\d+)*)$/);
		const suffixed = term.match(/^(\d+(\.\d+)*)\.?[a-z]+\d*$/);
		if (suffixed) versions.push(suffixed[1]);
		else if (!glued) words.push(term);
		else if (glued[1] === 'v') versions.push(glued[2]);
		// R2처럼 영문 한 글자에 붙은 숫자는 버전 이름의 일부라 검색에 쓰지 않는다.
		else if (!/^[a-z]$/.test(glued[1])) {
			words.push(glued[1]);
			versions.push(glued[2]);
		}
	}
	return { words, versions };
}

// supportSchedule이 만든 제품을 검색, 분류, 정렬한다. 제품마다 맞은 버전(matched)과 없는 버전 글자(missing)를 붙인다.
export function selectSupport(products, { q = '', kind, sort } = {}) {
	const { words, versions } = parseQuery(q, products);
	const asked = words.join('');
	const found = products
		.filter(product => (!kind || product.kind === kind) && words.every(word => hasWord(product, word)))
		.map(product => ({
			...product,
			matched: product.versions.filter(version => versions.some(wanted => hasNumber(version.name, wanted))).map(version => version.name),
			missing: versions.filter(wanted => !product.versions.some(version => hasNumber(version.name, wanted))).join(', ')
		}));
	// 검색한 버전이 있는 제품이 하나라도 있으면 그 제품만 남긴다('스프링 3.5'는 Spring Boot만 남는다). 이름을 그대로 친 제품은 남긴다.
	// 어느 제품에도 없으면 모두 남겨 없다고 적는다. 버전만 쳤으면 그 버전이 있는 제품만 남긴다.
	const anyHit = found.some(product => product.matched.length);
	const kept = found.filter(product => !versions.length || product.matched.length || (words.length && (!anyHit || squash(product.name) === asked)));
	// 확정 날짜, 최소 보장만, 날짜 없음, 모두 끝남 순서다.
	const rank = product => product.next ? (product.next.atLeast ? 1 : 0) : product.current.length || !product.versions.length ? 2 : 3;
	const bySoonest = (a, b) => rank(a) - rank(b) || (a.next ? lastDay(a.next).localeCompare(lastDay(b.next)) : 0);
	// 이름이나 별칭을 그대로 친 제품은 정렬보다 먼저 앞에 둔다.
	const exact = product => names(product).includes(asked);
	return kept.sort((a, b) => exact(b) - exact(a) || (sort === 'name' ? 0 : bySoonest(a, b)) || a.name.localeCompare(b.name, 'en'));
}
