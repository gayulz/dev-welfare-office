// 캘린더 창과 관심 옮기기, 받기 창을 여닫는다. 창의 틀은 share.js의 공유 창을 함께 쓴다.
// 배포 때 판 번호는 app.js와 sw.js에만 붙으므로 여기서는 아무것도 가져오지 않고 필요한 함수를 인자로 받는다.
const get = id => document.getElementById(id);
const shortDate = date => `${Number(date.slice(5, 7))}월 ${Number(date.slice(8))}일`;
const IN_APP_NOTICE = '이 앱 안에서 합치면 평소 쓰는 브라우저에서는 보이지 않습니다. 메뉴에서 다른 브라우저로 연 뒤 합치기를 눌러 주세요.';

// 상세 보기의 캘린더 단추가 부를 함수를 돌려준다.
export function setupCalendar({ openSheet, element, calendarDates, googleCalendarUrl, calendarFile, today }) {
	let row;
	let dates = [];
	const picked = () => dates[get('dates').querySelector('input:checked').value];
	// 구글은 링크로 열어 팝업 차단에 걸리지 않게 하고, 고른 일정이 바뀌면 주소를 바꾼다.
	const linkGoogle = () => { get('google').href = googleCalendarUrl(row, picked()); };
	get('dates').addEventListener('change', linkGoogle);
	get('download').addEventListener('click', () => {
		const date = picked();
		const url = URL.createObjectURL(new Blob([calendarFile(row, date, new Date())], { type: 'text/calendar;charset=utf-8' }));
		const file = element('a');
		file.href = url;
		file.download = `${date.label} ${row.title} ${row.roundName}`.replace(/[\\/:*?"<>|]+/g, ' ').trim() + '.ics';
		file.click();
		// 바로 지우면 내려받기가 끊기는 브라우저가 있다.
		setTimeout(() => URL.revokeObjectURL(url), 10000);
	});
	return (item, trigger) => {
		row = item;
		dates = calendarDates(item, today);
		const preferred = Math.max(0, dates.findIndex(date => date.label === '접수 마감'));
		get('dates').replaceChildren(element('legend', '', '넣을 일정을 고르세요'), ...dates.map((date, index) => {
			const option = element('label');
			const radio = element('input');
			radio.type = 'radio';
			radio.name = 'calendar-date';
			radio.value = index;
			radio.checked = index === preferred;
			const time = element('time', '', date.start === date.end ? shortDate(date.start) : `${shortDate(date.start)} ~ ${shortDate(date.end)}`);
			time.dateTime = date.start;
			option.append(radio, element('span', '', date.label), time);
			return option;
		}));
		linkGoogle();
		openSheet('calendar-sheet', { heading: '캘린더에 넣기', title: [item.title, item.roundName].filter(Boolean).join(' '), text: '저장하기 전에 공식 일정을 확인해 주세요.', prose: true, trigger });
	};
}

// 관심 목록을 링크로 보내고(move), #saved= 로 연 링크를 받아 합친다(receive).
export function setupTransfer({ share, openSheet, savedLink, readSavedLink, mergeSaved, inApp, rows, favorites, onMerged }) {
	// 받기 창이 떠 있는 동안 받은 내용
	let pending;
	const dialog = get('share-dialog');
	const move = trigger => {
		const urls = favorites();
		share(`관심 자료 ${urls.length}건`, savedLink(urls), trigger, { heading: '다른 기기로 옮기기', text: '받는 기기에서 링크를 열고 합치기를 누르세요. 기존 관심 자료는 그대로 남습니다.' });
	};
	const receive = () => {
		const received = readSavedLink(location.hash, rows);
		if (!received) return;
		const { urls, missing } = received;
		const kept = favorites();
		const total = new Set([...kept, ...urls]).size;
		const overlap = kept.length + urls.length - total;
		pending = { urls, total };
		get('merge').hidden = !urls.length;
		get('cancel').firstElementChild.textContent = urls.length ? '취소' : '닫기';
		const here = kept.length ? `이 기기에 관심 자료가 ${kept.length}건 있습니다.` : '이 기기에는 아직 관심 자료가 없습니다.';
		openSheet('receive', {
			heading: '관심 목록 받기',
			title: `관심 ${urls.length}건을 받았습니다`,
			text: [
				urls.length && `${here}${overlap ? ` 겹치는 ${overlap}건은 한 번만 담습니다.` : ''} 합치면 총 ${total}건입니다.`,
				missing && `${missing}건은 지금 목록에 없어 빠집니다.`
			].filter(Boolean).join(' '),
			prose: true,
			hint: !urls.length ? '' : inApp(navigator.userAgent) ? IN_APP_NOTICE : '기존 관심 자료는 지우지 않습니다.'
		});
	};
	get('merge').addEventListener('click', () => {
		let next;
		try { next = mergeSaved(localStorage, pending.urls); }
		catch { get('share-status').textContent = '관심 목록을 저장하지 못했습니다. 브라우저 저장 설정을 확인해 주세요.'; return; }
		pending.merged = onMerged(next, pending.total);
		dialog.close();
	});
	get('cancel').addEventListener('click', () => dialog.close());
	// 합치기, 취소, 닫기 어느 쪽이든 주소의 #saved= 를 지워 새로 고쳐도 다시 묻지 않는다.
	dialog.addEventListener('close', () => {
		if (!pending) return;
		// 화면 읽기 프로그램이 듣도록, 창이 닫히고 초점이 돌아온 뒤에 합쳤다고 적는다.
		if (pending.merged) { get('move').focus({ preventScroll: true }); pending.merged(); }
		pending = null;
		if (location.hash.startsWith('#saved=')) history.replaceState(history.state, '', location.pathname + location.search);
	});
	window.addEventListener('hashchange', receive);
	return { move, receive };
}
