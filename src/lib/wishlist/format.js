const MAX_TITLE = 200;
const MAX_SPECS = 120;
const MAX_IMAGE = 2048;

/**
 * @param {'list' | 'save' | 'remove'} action
 * @param {number} status
 * @param {string} [detail]
 */
export function errorMessage(action, status, detail = '') {
	const what = { list: 'load your wishlist', save: 'save this home', remove: 'remove this home' }[
		action
	];
	if (status === 0) return `Couldn’t ${what}. Check your connection and try again.`;
	if (status === 401) return 'Your session ended. Sign in again.';
	if (status === 409) return 'Your wishlist is full. Remove a home to save another.';
	if (status === 400 && detail) return `${detail.charAt(0).toUpperCase()}${detail.slice(1)}.`;
	return `Couldn’t ${what}. The server returned error ${status}. Try again.`;
}

/** @param {any} item */
export function toSaved(item) {
	return {
		id: item.listing_id,
		market: item.market,
		title: item.title,
		specs: item.specs,
		image: item.image,
		price: item.price,
		savedAt: item.saved_at
	};
}

/**
 * @param {string} market
 * @param {{ title?: string, specs?: string, image?: string, price: number }} listing
 */
export function toSaveBody(market, listing) {
	const image = listing.image ?? '';
	return {
		market,
		title: (listing.title ?? '').slice(0, MAX_TITLE),
		specs: (listing.specs ?? '').slice(0, MAX_SPECS),
		image: image.length > MAX_IMAGE ? '' : image,
		price: Math.round(listing.price)
	};
}
