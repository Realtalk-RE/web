const VARIANTS = ['start', 'end', 'both'];

export function highlight(node) {
	const variant = VARIANTS[Math.floor(Math.random() * VARIANTS.length)];
	node.classList.add(`rt-highlight--${variant}`);
	return {
		destroy() {
			node.classList.remove(`rt-highlight--${variant}`);
		}
	};
}
