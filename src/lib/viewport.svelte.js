export function viewportVariant(breakpoint = 768) {
	let isDesktop = $state(typeof window !== 'undefined' ? window.innerWidth >= breakpoint : false);

	if (typeof window !== 'undefined') {
		const query = window.matchMedia(`(min-width: ${breakpoint}px)`);
		query.addEventListener('change', (event) => (isDesktop = event.matches));
	}

	return {
		get variant() {
			return isDesktop ? 'desktop' : 'mobile';
		}
	};
}
