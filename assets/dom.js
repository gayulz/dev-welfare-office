import { safeUrl } from './catalog.js?v=site-version';

export const get = id => document.getElementById(id);

export function element(tag, className, text) {
	const node = document.createElement(tag);
	if (className) node.className = className;
	if (text != null) node.textContent = text;
	return node;
}

export function link(url, label) {
	const href = safeUrl(url);
	if (!href) return document.createTextNode('공식 링크 확인 필요');
	const a = document.createElement('a');
	a.href = href;
	a.target = '_blank';
	a.rel = 'noopener noreferrer';
	a.textContent = label;
	return a;
}

const icons = {
	calendar: 'M4 5h16v16H4zM8 3v5m8-5v5M4 11h16M8 15h2m4 0h2m-8 3h2',
	archive: 'M3 4h18v5H3zM5 9v11h14V9m-9 4h4',
	share: 'M8 11l8-5M8 13l8 5M8 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M22 5a3 3 0 1 1-6 0 3 3 0 0 1 6 0M22 19a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
	safe: 'M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM12 7v5m0 4h.01',
	tool: 'M15 3a6 6 0 0 0-6 8L3 17a2.8 2.8 0 0 0 4 4l6-6a6 6 0 0 0 8-7l-4 3-4-4 3-4z',
	blog: 'M12 6C9 4 6 4 2 4v14c4 0 7 0 10 2 3-2 6-2 10-2V4c-4 0-7 0-10 2Zm0 0v14',
	misc: 'M4 3h16v18H4zM8 8h8M8 12h8M8 16h5',
	plus: 'M4 12h16m-8-8v16',
	minus: 'M4 12h16',
	down: 'm5 9 7 7 7-7',
	right: 'm9 5 7 7-7 7'
};

export function icon(name) {
	const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
	const attributes = {
		viewBox: '0 0 24 24', width: '19', height: '19', fill: 'none',
		stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
		'aria-hidden': 'true'
	};
	for (const [key, value] of Object.entries(attributes)) svg.setAttribute(key, value);
	const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
	path.setAttribute('d', icons[name]);
	svg.append(path);
	return svg;
}
