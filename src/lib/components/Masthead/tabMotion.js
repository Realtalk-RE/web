const SLIDE_MS = 320;
const MOTION_ID = 'rt-masthead-tab';

export function measureTabs(nav) {
	if (!nav?.clientWidth) return null;
	const origin = nav.getBoundingClientRect().left - nav.scrollLeft;
	const spanOf = (element) => {
		if (!element) return null;
		const { left, width } = element.getBoundingClientRect();
		return { left: left - origin, width };
	};
	const tabs = new Map();
	for (const tab of nav.querySelectorAll('[data-tab]')) {
		tabs.set(tab, { ...spanOf(tab), label: spanOf(tab.querySelector('[data-tab-label]')) });
	}
	return { tabs, line: spanOf(nav.querySelector('[data-tab-line]')) };
}

export function slideTabs(nav, from) {
	if (!from || !nav?.clientWidth) return;
	for (const animation of nav.getAnimations({ subtree: true })) {
		if (animation.id === MOTION_ID) animation.cancel();
	}
	const to = measureTabs(nav);
	const easing =
		getComputedStyle(nav).getPropertyValue('--rt-motion-ease-out').trim() || 'ease-out';
	const play = (element, start, end) =>
		element.animate([start, end], { id: MOTION_ID, duration: SLIDE_MS, easing });
	const slide = (element, distance) => {
		if (Math.abs(distance) < 0.5) return;
		play(element, { transform: `translateX(${distance}px)` }, { transform: 'none' });
	};

	for (const [tab, end] of to.tabs) {
		const start = from.tabs.get(tab);
		if (!start) continue;
		slide(tab, start.left - end.left);
		slide(
			tab.querySelector('[data-tab-label]'),
			start.label.left - start.left - (end.label.left - end.left)
		);
	}

	const line = nav.querySelector('[data-tab-line]');
	const tab = line?.closest('[data-tab]');
	const tabStart = from.tabs.get(tab);
	if (!tabStart) return;
	if (from.line) {
		const distance = from.line.left - tabStart.left;
		const stretch = from.line.width / to.line.width;
		play(
			line,
			{ transform: `translateX(${distance}px) scaleX(${stretch})` },
			{ transform: 'none' }
		);
	}
	const icon = tab.querySelector('[data-tab-icon]');
	if (icon) play(icon, { opacity: 0, transform: 'scale(0.5)' }, { opacity: 1, transform: 'none' });
}
