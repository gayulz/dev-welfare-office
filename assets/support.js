// 개발자 뉴스 탭의 글 위에 두는 지원 종료 일정.
// 배포 때 판 번호는 app.js와 sw.js에만 붙으므로 여기서는 아무것도 가져오지 않고 필요한 함수를 인자로 받는다.
function versionTable({ name, versions }, element) {
	// 좁은 화면에서 행을 다시 배치해도 표로 읽히도록 역할을 직접 적는다.
	const part = (tag, role, text, className = '') => {
		const node = element(tag, className, text);
		node.setAttribute('role', role);
		return node;
	};
	const row = (...cells) => { const node = part('tr', 'row'); node.append(...cells); return node; };
	const head = part('thead', 'rowgroup');
	head.append(row(...['버전', '끝나는 날', '상태'].map(label => { const cell = part('th', 'columnheader', label); cell.scope = 'col'; return cell; })));
	const body = part('tbody', 'rowgroup');
	body.append(...versions.map(version => {
		const title = part('th', 'rowheader', version.name);
		title.scope = 'row';
		const status = part('td', 'cell');
		const badge = element('span', 'support-status', version.status);
		badge.dataset.status = version.status;
		status.append(badge);
		return row(title, part('td', 'cell', version.label), status);
	}));
	const table = part('table', 'table', null, 'support-table');
	// 숨긴 caption은 접근성 트리에 빈 행으로 끼어들어, 표 이름은 속성으로 준다.
	table.setAttribute('aria-label', name + ' 버전별 지원 종료 일정');
	table.append(head, body);
	const frame = element('div', 'support-frame');
	frame.append(table);
	return frame;
}

export function supportDetails({ products, nextText, checked }, { element, icon, link }) {
	const details = element('details', 'support');
	const summary = element('summary');
	const heading = element('span', 'support-head');
	// 요약 한 줄은 날짜가 연도와 월 사이에서 갈리지 않게, 날짜 안의 공백만 붙임 공백으로 바꾼다.
	const next = (nextText || '안내할 일정이 없습니다').replace(/\d{4}년 \d{1,2}월( \d{1,2}일)?/g, date => date.replaceAll(' ', '\u00a0'));
	heading.append(element('strong', '', '지원 종료 일정'), ' ', element('span', '', '다음 종료: ' + next));
	summary.append(heading, icon('down'));
	const body = element('div', 'support-body');
	body.append(element('h2', 'sr', '제품별 지원 종료 일정'), ...products.map(product => {
		const section = element('section', 'support-product');
		const official = link(product.url, '공식 링크');
		official.className = 'text-link';
		official.setAttribute?.('aria-label', product.name + ' 공식 링크 (새 창)');
		const source = element('p', 'support-source');
		source.append(official, element('span', '', '확인일 ' + checked));
		section.append(element('h3', '', product.name), element('p', 'support-basis', product.basis), versionTable(product, element), source);
		return section;
	}));
	details.append(summary, body);
	return details;
}
