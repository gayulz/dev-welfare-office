import { costView, datePill, safeUrl } from './catalog.js?v=site-version';
import { element, get } from './dom.js?v=site-version';
import { share, shareUrl } from './share.js?v=site-version';
import { reportUrl } from './links.js?v=site-version';
import { calendarDates } from './calendar.js?v=site-version';

function dateLine(line, { group, schedule, roundName, applyStart, applyEnd }) {
	if (group === 'events' && !applyEnd) {
		// 행사 날짜의 원래 글자를 유지하면서 물결표와 끝 날짜를 함께 옮긴다.
		const [start, end] = schedule.split('~ ');
		if (end) line.replaceChildren(start, element('span', 'range-end', '~ ' + end));
		return;
	}
	if (!applyStart && !applyEnd) return;
	const dot = date => date.replaceAll('-', '.');
	line.replaceChildren();
	if (roundName) line.append(roundName, ' ');
	// 좁은 화면에서는 물결표와 마감일이 함께 다음 줄로 넘어간다.
	if (applyStart) line.append(dot(applyStart), applyEnd ? ' ~\u00a0' : '\u00a0~');
	if (applyEnd) {
		const end = element('time', '', dot(applyEnd));
		end.dateTime = applyEnd;
		line.append(end);
		if (!applyStart) line.append(' 마감');
	}
	line.classList.add('has-date');
	line.hidden = false;
}

function fillCost(el, item, mobile, today, fresh) {
	const cost = el.querySelector('.cost');
	const { prices, note, plain, line } = costView(item, mobile);
	const list = element('span', 'prices');
	list.append(...prices.flatMap((price, index) => index ? [' ', element('span', '', price)] : [element('span', '', price)]));
	cost.replaceChildren(list, ...note ? [' ', element('small', '', note)] : []);
	cost.classList.toggle('plain', plain);
	cost.hidden = !prices.length;
	const capsules = el.querySelector('.capsules');
	const pills = element('span', 'pills');
	const date = datePill(item, today);
	if (fresh.has(item.url)) pills.append(element('span', 'pill new', '새 자료'));
	if (date) pills.append(element('span', 'pill ' + date.kind, date.text));
	if (pills.childElementCount) capsules.append(pills);
	if (mobile && !cost.hidden) capsules.append(cost);
	capsules.hidden = !capsules.childElementCount;
	const detail = el.querySelector('.record-details');
	if (line) {
		const fee = element('div', 'fee');
		fee.append(element('b', '', line[0]), line[1]);
		detail.prepend(fee);
	}
}

// 상세의 공유, 정보 수정 요청, 캘린더 단추를 자료에 잇는다.
function wireActions(el, item, today, openCalendar) {
	const shareButton = el.querySelector('.share-record');
	shareButton.setAttribute('aria-label', item.title + ' 공유');
	shareButton.addEventListener('click', () => share(item.title, shareUrl({ tab: item.group, q: item.title }), shareButton));
	const report = el.querySelector('.report');
	report.href = reportUrl(item);
	report.setAttribute('aria-label', item.title + ' 정보가 달라요 (GitHub 공개 게시판, 계정 필요, 새 창)');
	const calendar = el.querySelector('.calendar');
	calendar.hidden = !calendarDates(item, today).length;
	calendar.setAttribute('aria-label', item.title + ' 캘린더에 넣기');
	calendar.addEventListener('click', () => openCalendar(item, calendar));
}

function wireDetails(el, item, index, mobile, expanded) {
	const detail = el.querySelector('.record-details');
	const toggle = el.querySelector('.toggle');
	detail.id = 'detail-' + index;
	detail.hidden = mobile && !expanded.has(item.url);
	toggle.setAttribute('aria-controls', detail.id);
	const updateToggle = () => {
		toggle.textContent = detail.hidden ? '상세 보기' : '상세 접기';
		toggle.setAttribute('aria-label', item.title + ' ' + toggle.textContent);
		toggle.setAttribute('aria-expanded', String(!detail.hidden));
	};
	updateToggle();
	toggle.addEventListener('click', () => {
		detail.hidden = !detail.hidden;
		if (detail.hidden) expanded.delete(item.url);
		else expanded.add(item.url);
		updateToggle();
	});
}

export function setupRecord({ today, media, fresh, expanded, openCalendar, isSaved, onToggleSaved }) {
	return function record(item, index) {
		const el = get('record').content.firstElementChild.cloneNode(true);
		el.dataset.kind = item.group;
		el.dataset.url = item.url;
		const star = el.querySelector('.star');
		const updateStar = () => star.setAttribute('aria-pressed', String(isSaved(item.url)));
		star.setAttribute('aria-label', item.title + ' 관심 저장');
		updateStar();
		star.addEventListener('click', () => onToggleSaved(item.url, el, updateStar));

		el.classList.toggle('is-free', item.free);
		for (const part of el.querySelectorAll('[data-key]')) {
			const value = part.dataset.key === 'condition'
				? item[media.matches ? 'cardConditionMobile' : 'cardCondition']
				: item[part.dataset.key] || '';
			part.textContent = value;
			part.hidden = !value;
		}
		dateLine(el.querySelector('.schedule'), item);
		const source = el.querySelector('.source');
		const href = safeUrl(item.url);
		if (href) {
			source.href = href;
			source.setAttribute('aria-label', item.title + ' 공식 링크 (새 창)');
		} else source.replaceWith(document.createTextNode('공식 링크 확인 필요'));
		el.querySelector('.terms').hidden = media.matches && !item.cardConditionMobile;
		fillCost(el, item, media.matches, today, fresh);
		wireActions(el, item, today, openCalendar);
		wireDetails(el, item, index, media.matches, expanded);
		if (!media.matches) {
			el.querySelector('.overview').append(el.querySelector('.exam'), el.querySelector('[data-key="summary"]'));
		}
		return el;
	};
}
