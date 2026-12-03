export const anchors = $state({ slot: null });

export function registerSlot(node) {
	anchors.slot = node;
	return {
		destroy() {
			if (anchors.slot === node) anchors.slot = null;
		}
	};
}
