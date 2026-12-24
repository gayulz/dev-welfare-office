import { test } from 'node:test';
import assert from 'node:assert/strict';
import { prepare } from '../assets/catalog.js';
import { calendarDates, googleCalendarUrl, calendarFile } from '../assets/calendar.js';

test('오늘 이후 접수와 현재 회차의 시험, 행사, 대회 일정을 구분한다', () => {
	const today = '2028-02-28';
	const [benefit, conference, hackathon, contest, ongoing, certificate] = prepare({
		benefits: [{ applyStart: today, applyBy: '2028-02-29' }],
		events: [
			{ subs: ['컨퍼런스'], applyBy: '2028-02-27', startDate: today, endDate: '2028-02-29' },
			{ subs: ['해커톤'], applyBy: '2028-02-29', startDate: '2028-03-02' },
			{ subs: ['공모전'], startDate: '2028-03-03' },
			{ subs: ['컨퍼런스'], startDate: '2028-02-27', endDate: '2028-02-29' }
		],
		certificates: [{ rounds: [
			{ applyStart: '2028-02-27', applyEnd: today, examDate: '2028-03-05', examEnd: '2028-03-07' },
			{ applyStart: '2028-04-01', applyEnd: '2028-04-02', examDate: '2028-04-10' }
		] }]
	}, today);
	const date = (label, start, end = start) => ({ label, start, end });
	assert.deepEqual(calendarDates(benefit, today), [date('접수 시작', today), date('접수 마감', '2028-02-29')]);
	assert.deepEqual(calendarDates(conference, today), [date('행사', today, '2028-02-29')]);
	assert.deepEqual(calendarDates(hackathon, today), [date('접수 마감', '2028-02-29'), date('대회', '2028-03-02')]);
	assert.deepEqual(calendarDates(contest, today), [date('대회', '2028-03-03')]);
	assert.deepEqual(calendarDates(ongoing, today), []);
	assert.deepEqual(calendarDates(certificate, today), [date('접수 마감', today), date('시험', '2028-03-05', '2028-03-07')]);
});

test('구글 링크는 제목과 공식 주소를 보존하고 종일 일정의 끝을 다음 날로 보낸다', () => {
	const row = { title: '개발 & 시험', url: 'https://example.test/info?day=1&lang=ko' };
	const date = { label: '접수 마감', start: '2028-02-28', end: '2028-02-29' };
	const url = new URL(googleCalendarUrl(row, date));
	assert.equal(url.origin + url.pathname, 'https://calendar.google.com/calendar/render');
	assert.deepEqual(Object.fromEntries(url.searchParams), {
		action: 'TEMPLATE', text: '접수 마감: 개발 & 시험', dates: '20280228/20280301',
		details: row.url + '\n\n일정이 바뀔 수 있으니 공식 페이지에서 확인해 주세요.'
	});
});

test('캘린더 파일은 CRLF, UTF-8 줄 접기, 이스케이프, 종일 날짜, 전날 알림을 지킨다', () => {
	const long = '한글 일정'.repeat(18);
	const row = { title: long + ' \\;,\r\n다음 줄\r세 번째\n마지막', url: 'https://example.test/info?a=1,2;b=3' };
	const date = { label: '접수 마감', start: '2027-12-31', end: '2027-12-31' };
	const file = calendarFile(row, date, new Date('2027-12-22T12:34:56.789+09:00'));
	assert.doesNotMatch(file.replaceAll('\r\n', ''), /[\r\n]/);
	assert.ok(file.endsWith('END:VCALENDAR\r\n'));
	assert.ok(file.includes('\r\n '));
	for (const line of file.split('\r\n')) assert.ok(Buffer.byteLength(line) <= 75, line);
	const lines = file.replaceAll('\r\n ', '').split('\r\n');
	const escapedTitle = long + ' ' + String.raw`\\\;\,\n다음 줄\n세 번째\n마지막`;
	for (const line of [
		'BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT', 'DTSTAMP:20271222T033456Z',
		'DTSTART;VALUE=DATE:20271231', 'DTEND;VALUE=DATE:20280101',
		'SUMMARY:접수 마감: ' + escapedTitle,
		String.raw`DESCRIPTION:https://example.test/info?a=1\,2\;b=3\n\n일정이 바뀔 수 있으니 공식 페이지에서 확인해 주세요.`,
		'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-PT15H', 'DESCRIPTION:접수 마감: ' + escapedTitle, 'END:VALARM', 'END:VEVENT'
	]) assert.ok(lines.includes(line), line);
});

test('일정 UID는 날짜를 고쳐도 유지하고 자료 주소나 일정 종류가 다르면 바뀐다', () => {
	const row = { title: '시험', url: 'https://example.test/certificate' };
	const date = { label: '시험', start: '2027-12-31', end: '2028-01-02' };
	const uid = (item, schedule, now) => calendarFile(item, schedule, now).replaceAll('\r\n ', '').match(/^UID:(.+)$/m)?.[1];
	const old = uid(row, date, '2027-12-22T00:00:00Z');
	assert.ok(old);
	assert.equal(uid({ ...row, title: '시험 제목 수정' }, { ...date, start: '2028-01-01', end: '2028-01-03' }, '2027-12-23T00:00:00Z'), old);
	assert.notEqual(uid({ ...row, url: row.url + '/2' }, date, '2027-12-22T00:00:00Z'), old);
	assert.notEqual(uid(row, { ...date, label: '접수 마감' }, '2027-12-22T00:00:00Z'), old);
});

test('자격증 일정은 회차를 제목과 UID에 넣고 같은 회차의 날짜만 바뀌면 UID를 유지한다', () => {
	const today = '2027-01-01';
	const written = round => {
		const [row] = prepare({ certificates: [{ title: '기사', url: 'https://example.test/c', rounds: [round] }] }, today);
		const file = calendarFile(row, calendarDates(row, today).find(date => date.label === '시험'), today).replaceAll('\r\n ', '');
		return { uid: file.match(/^UID:(.+)$/m)[1], title: file.match(/^SUMMARY:(.+)$/m)[1] };
	};
	const first = written({ name: '1회 필기', applyStart: '2027-02-01', applyEnd: '2027-02-04', examDate: '2027-03-01' });
	assert.equal(first.title, '시험: 기사 1회 필기');
	assert.equal(written({ name: '1회 필기', applyStart: '2027-02-02', applyEnd: '2027-02-05', examDate: '2027-03-08' }).uid, first.uid);
	assert.notEqual(written({ name: '1회 실기', applyStart: '2027-02-01', applyEnd: '2027-02-04', examDate: '2027-03-01' }).uid, first.uid);
});
