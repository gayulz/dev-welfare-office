const encoder = new TextEncoder();

function urlCode(url) {
	// FNV-1a 32비트로 링크에 들어갈 짧고 일정한 값을 만든다.
	let hash = 0x811c9dc5;
	for (const byte of encoder.encode(url)) hash = Math.imul(hash ^ byte, 0x01000193);
	return (hash >>> 0).toString(36);
}

export function savedLink(urls) {
	return 'https://gayulz.github.io/dev-welfare-office/#saved=' + [...new Set(urls.map(urlCode))].join(',');
}

export function readSavedLink(hash, items) {
	if (typeof hash !== 'string' || !hash.startsWith('#saved=')) return null;
	const codes = new Set(new URLSearchParams(hash.slice(1)).get('saved').split(',').filter(Boolean));
	const byCode = new Map();
	for (const { url } of items) {
		const code = urlCode(url);
		// 짧은 값이 같아 어느 주소인지 구분할 수 없으면 누락으로 센다.
		if (!byCode.has(code)) byCode.set(code, url);
		else if (byCode.get(code) !== url) byCode.set(code, null);
	}
	const urls = [...codes].map(code => byCode.get(code)).filter(Boolean);
	return { urls, missing: codes.size - urls.length };
}

export function reportUrl(row) {
	const params = new URLSearchParams({
		title: `[정보 수정] ${row.title}`,
		body: `<!-- 공개 게시판입니다. 개인정보는 적지 마세요. -->\n자료명: ${row.title}\n공식 주소: ${row.url}\n확인일: ${row.checkedAt || row.checked || ''}\n\n달라진 정보:\n`
	});
	return 'https://github.com/gayulz/dev-welfare-office/issues/new?' + params;
}
