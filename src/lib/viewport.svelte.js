// Tiny reactive breakpoint helper — avoids a responsive-layout dependency for the one thing
// this app needs: picking 'desktop' vs 'mobile' for components whose variant prop the caller
// controls (RTSpacesRoom, RTSettingsList, RTPricingModal all follow this convention).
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
