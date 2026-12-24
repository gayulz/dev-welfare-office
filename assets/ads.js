// 첫 화면 자료 목록 사이의 광고. 몇 번째 자료 뒤에 어떤 크기로 두고 언제 부를지 맡는다.
import { element } from './dom.js?v=site-version';

// 몇 번째 자료 뒤에 무엇을 두는지 적은 표. 목록 끝의 쿠팡 자리는 따로 더한다.
const SPOTS = [[4, 'adfit'], [8, 'coupang'], [14, 'adfit'], [22, 'coupang'], [34, 'adfit'], [50, 'coupang'], [70, 'coupang'], [94, 'adfit'], [122, 'coupang'], [154, 'coupang']];
// 애드핏 광고 단위. 크기의 폭마다 자리 순서대로 넷이고, 한 페이지에서 같은 단위는 한 번만 쓴다.
export const UNITS = {
	320: ['DAN-0ApKpHbzsCGqGzu3', 'DAN-yAbrmUSlj9IHW0zT', 'DAN-qromxJXLmIxhJBM3', 'DAN-PpbAbAsd99VQWd5d'],
	300: ['DAN-GCpenH5sptIg2S11', 'DAN-fkjTP8LrfM64WgSa', 'DAN-tj0Rz1qQmcM7Hc4m', 'DAN-g4Kx76oEybT9wpeX'],
	728: ['DAN-zJI1cTeAew9J4XUo', 'DAN-aDZS3u8Kt4hmA3kH', 'DAN-iUvQlbh2Kqiu9qDE', 'DAN-uw8LezwzrEEdEWXV']
};
const ADFIT_SCRIPT = 'https://t1.kakaocdn.net/kas/static/ba.min.js';
// 애드핏은 내보낼 광고가 없으면 단위에 적어 둔 이름의 함수를 부른다.
const ADFIT_FAIL = 'devbenefitAdFail';
const COUPANG = 'https://ads-partners.coupang.com/';
// 검색어를 치는 동안에는 자리가 없어졌다 생기기를 되풀이한다(한글은 조합 중에 0건이 된다).
// 이 시간 동안 자리를 지킨 광고만 불러서 버려질 광고 요청이 쌓이지 않게 한다.
const SETTLE_MS = 500;
const COUPANG_NOTE = '이 사이트는 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.';

export function adSpots(count) {
	if (count < 8) return [];
	const spots = SPOTS.filter(([after]) => after + 2 <= count).map(([after, kind]) => ({ after, kind }));
	if (count - spots.at(-1).after >= 4) spots.push({ after: count, kind: 'coupang' });
	return spots;
}

// 애드핏 [폭, 높이]. width는 목록 폭, borrow는 좁은 화면에서 양옆으로 빌리는 폭이다.
export function adfitSize(width, borrow = 0) {
	if (width >= 728) return [728, 90];
	if (width >= 320) return [320, 100];
	return width + borrow >= 300 ? [300, 250] : null;
}

// 쿠팡 [폭, 높이]. card는 표가 아니라 카드로 보이는 화면인지다.
export const coupangSize = (width, borrow, card) => card ? [Math.min(320, width + borrow), 100] : [Math.min(680, width), 140];

const whenSettled = (ad, load) => setTimeout(() => { if (ad.isConnected) load(); }, SETTLE_MS);

function coupangFrame(width, height) {
	const frame = element('iframe');
	// 주소를 마지막에 넣어야 loading과 referrerpolicy가 적용된다.
	const attributes = {
		width, height, frameborder: '0', scrolling: 'no', referrerpolicy: 'unsafe-url', loading: 'lazy', title: '쿠팡 상품 광고',
		src: `${COUPANG}widgets.html?id=1071984&template=carousel&trackingCode=AF3075571&subId=&width=${width}&height=${height}&tsource=`
	};
	for (const [name, value] of Object.entries(attributes)) frame.setAttribute(name, value);
	return frame;
}

export function setupAds(list, media) {
	// 실제 광고는 이 주소에서만 부른다. 다른 곳에서는 크기만 같은 빈 칸을 보여 준다.
	const live = location.hostname === 'devbenefit.kr';
	// 이 폭 이하에서는 광고가 속지의 양옆 여백을 8px씩 빌린다. features.css의 조건과 같아야 한다.
	const narrow = matchMedia('(max-width: 410px)');
	let rows = [], width = 0;
	let shown = new Map(); // 자리 이름(몇 번째 뒤인지, 끝은 'end') -> 목록에 있는 광고
	const failed = new Set(); // 이번 방문에서 광고를 받지 못한 애드핏 단위
	let script, adfitBlocked = false, coupangCheck, coupangBlocked = false;

	function wanted(count) {
		const borrow = narrow.matches ? 16 : 0;
		let order = 0;
		return adSpots(count).flatMap(({ after, kind }) => {
			const key = after === count ? 'end' : after;
			if (kind === 'coupang') return coupangBlocked ? [] : { key, after, kind, size: coupangSize(width, borrow, media.matches) };
			// 단위는 자리 순서를 따른다. 자리를 만들지 못해도 뒤 자리의 단위는 바뀌지 않는다.
			const index = order++;
			const size = adfitSize(width, borrow);
			const unit = size && UNITS[size[0]][index];
			return !unit || adfitBlocked || failed.has(unit) ? [] : { key, after, kind, size, unit };
		});
	}

	// 광고 차단이나 오프라인이면 쿠팡 자리를 없애고 이번 방문에서는 다시 시도하지 않는다.
	const checkCoupang = () => coupangCheck ||= fetch(COUPANG + 'g.js', { mode: 'no-cors', cache: 'no-store' }).then(() => true, () => {
		coupangBlocked = true;
		fill(rows);
		return false;
	});

	// 애드핏은 자리가 화면 위아래 600px 안으로 오면 부른다.
	const near = new IntersectionObserver(entries => {
		for (const { target, isIntersecting } of entries) {
			if (!isIntersecting) continue;
			near.unobserve(target);
			whenSettled(target, () => loadAdfit(target));
		}
	}, { rootMargin: '600px 0px' });

	function loadAdfit(ad) {
		const [adWidth, adHeight] = ad.dataset.size.split('x');
		const ins = element('ins', 'kakao_ad_area');
		ins.style.display = 'none';
		Object.assign(ins.dataset, { adUnit: ad.dataset.unit, adWidth, adHeight, adOnfail: ADFIT_FAIL });
		ad.querySelector('.ad-box').append(ins);
		if (window.adfit) window.adfit.render(ins);
		// 스크립트는 한 번만 받는다. 열리면서 화면에 있는 단위를 스스로 찾아 그린다.
		else if (!script) {
			script = element('script');
			script.async = true;
			script.src = ADFIT_SCRIPT;
			script.onload = script.onerror = () => {
				if (window.adfit) return;
				adfitBlocked = true;
				fill(rows);
			};
			document.body.append(script);
		}
	}

	// 빈 단위를 숨기기만 하면 애드핏이 페이지의 광고를 멈춰서 자리를 없앤다.
	window[ADFIT_FAIL] = ins => {
		failed.add(ins.dataset.adUnit);
		fill(rows);
	};

	function create({ kind, size: [w, h], unit }) {
		const ad = element('aside', 'ad');
		Object.assign(ad.dataset, { kind, size: `${w}x${h}` });
		ad.setAttribute('aria-label', '광고');
		const box = element('div', 'ad-box');
		box.style.width = w + 'px';
		box.style.height = h + 'px';
		ad.append(element('span', 'ad-label', '광고'));
		// 수수료 안내는 배너 위에 둔다. 파트너스 지침은 배너 아래 표시를 위반으로 본다.
		if (kind === 'coupang') ad.append(element('p', 'ad-note', COUPANG_NOTE));
		ad.append(box);
		if (!live) {
			box.classList.add('ad-test');
			box.textContent = `${kind === 'adfit' ? '애드핏' : '쿠팡'} ${w}x${h}`;
		} else if (kind === 'adfit') {
			ad.dataset.unit = unit;
			near.observe(ad);
		} else checkCoupang().then(ok => { if (ok) whenSettled(ad, () => box.append(coupangFrame(w, h))); });
		return ad;
	}

	function drop(ad) {
		near.unobserve(ad);
		const ins = ad.querySelector('ins');
		// 광고 쪽에서 오류가 나도 목록은 그려야 한다.
		try { if (ins) window.adfit?.destroy(ins); } catch {}
		ad.remove();
	}

	// 자료 줄을 바꿔 끼우고 광고 자리를 맞춘다. 남는 광고 요소는 옮기지 않는다. 옮기면 광고를 다시 부른다.
	function fill(next) {
		rows = next;
		width = list.clientWidth;
		const nodes = [...rows];
		const keep = new Map();
		wanted(rows.length).forEach((spot, index) => {
			const old = shown.get(spot.key);
			const ad = old?.dataset.size === spot.size.join('x') ? old : create(spot);
			keep.set(spot.key, ad);
			// 앞에 끼운 광고 수만큼 뒤로 밀린다.
			nodes.splice(spot.after + index, 0, ad);
		});
		for (const [key, ad] of shown) if (keep.get(key) !== ad) drop(ad);
		shown = keep;
		// 없어진 것은 빼고 자리가 어긋난 것만 끼운다. 자료 줄은 빠지거나 통째로 바뀔 뿐이라 남은 광고는 움직이지 않는다.
		const wantedNodes = new Set(nodes);
		for (const child of [...list.children]) if (!wantedNodes.has(child)) child.remove();
		let cursor = list.firstElementChild;
		for (const node of nodes) {
			if (node === cursor) cursor = cursor.nextElementSibling;
			else list.insertBefore(node, cursor);
		}
	}

	// 목록 폭이 달라지면 크기를 다시 고른다. 크기가 그대로인 광고는 남는다.
	new ResizeObserver(() => { if (list.clientWidth !== width) fill(rows); }).observe(list);
	return { fill };
}
