const encoder = new TextEncoder();

export function calendarDates(row, today) {
	const eventLabel = ['해커톤', '공모전'].includes(row.subs?.[0]) ? '대회' : '행사';
	return [
		['접수 시작', row.applyStart],
		['접수 마감', row.applyEnd],
		['시험', row.examDate, row.examEnd],
		[eventLabel, row.startDate, row.endDate]
	].filter(([, start]) => start && start >= today)
		.map(([label, start, end]) => ({ label, start, end: end || start }));
}

// 자격증은 회차마다 다른 일정이라, 회차를 제목과 UID에 넣는다.
const roundSuffix = (row, join, encode = value => value) => row.roundName ? join + encode(row.roundName) : '';

function eventFields(row, date) {
	// 자료의 끝 날짜는 포함하고, 캘린더에 넘길 때만 다음 날로 바꾼다.
	const next = new Date(Date.parse(date.end || date.start) + 86400000).toISOString().slice(0, 10);
	return {
		title: `${date.label}: ${row.title}${roundSuffix(row, ' ')}`,
		description: `${row.url}\n\n일정이 바뀔 수 있으니 공식 페이지에서 확인해 주세요.`,
		start: date.start.replaceAll('-', ''),
		end: next.replaceAll('-', '')
	};
}

export function googleCalendarUrl(row, date) {
	const { title, description, start, end } = eventFields(row, date);
	const params = new URLSearchParams({ action: 'TEMPLATE', text: title, dates: `${start}/${end}`, details: description });
	return 'https://calendar.google.com/calendar/render?' + params;
}

const escapeText = value => value.replace(/[\\;,]/g, '\\$&').replace(/\r\n?|\n/g, '\\n');

function foldLine(line) {
	let folded = '';
	let length = 0;
	for (const character of line) {
		const bytes = encoder.encode(character).length;
		if (length + bytes > 75) {
			folded += '\r\n ';
			length = 1;
		}
		folded += character;
		length += bytes;
	}
	return folded;
}

export function calendarFile(row, date, now) {
	const { title, description, start, end } = eventFields(row, date);
	// UID가 바뀌면 이미 넣은 일정이 두 번 생기므로 UID와 PRODID는 그대로 둔다.
	const uid = `${encodeURIComponent(row.url)}#${encodeURIComponent(date.label)}${roundSuffix(row, '#', encodeURIComponent)}@gayulz.github.io`;
	const stamp = new Date(now).toISOString().replace(/[-:]|\.\d{3}/g, '');
	return [
		'BEGIN:VCALENDAR',
		'VERSION:2.0',
		'PRODID:-//gayulz.github.io//dev-welfare-office//KO',
		'BEGIN:VEVENT',
		`UID:${uid}`,
		`DTSTAMP:${stamp}`,
		`DTSTART;VALUE=DATE:${start}`,
		`DTEND;VALUE=DATE:${end}`,
		`SUMMARY:${escapeText(title)}`,
		`DESCRIPTION:${escapeText(description)}`,
		'BEGIN:VALARM',
		'ACTION:DISPLAY',
		'TRIGGER:-PT15H',
		`DESCRIPTION:${escapeText(title)}`,
		'END:VALARM',
		'END:VEVENT',
		'END:VCALENDAR'
	].map(foldLine).join('\r\n') + '\r\n';
}
