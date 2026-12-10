export const SCROLL_REVEAL_ZONE = 80;
export const SCROLL_TOLERANCE = 4;

export function clampScroll(y, maxY) {
	return Math.min(Math.max(y, 0), Math.max(maxY, 0));
}

export function nextScrollHide({ anchor, hidden }, y) {
	if (y < SCROLL_REVEAL_ZONE) return { anchor: y, hidden: false };
	const continuing = hidden ? y >= anchor : y <= anchor;
	if (continuing) return { anchor: y, hidden };
	if (Math.abs(y - anchor) <= SCROLL_TOLERANCE) return { anchor, hidden };
	return { anchor: y, hidden: !hidden };
}
