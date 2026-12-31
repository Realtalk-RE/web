export const FIRST_PAGE = 8;
export const PAGE_SIZE = 6;

export const notShown = (items, shown) => {
	const keys = new Set(shown.map((item) => item.key));
	return items.filter((item) => !keys.has(item.key));
};

export const nextPage = (left, shownCount) =>
	left.slice(0, shownCount === 0 ? FIRST_PAGE : PAGE_SIZE);

export function keepPlace(items, shown) {
	if (shown.length <= FIRST_PAGE) return null;
	const firstOther = items.findIndex((item) => !item.lead);
	const leads = items.slice(0, firstOther < 0 ? items.length : firstOther);
	const still = new Set(items.map((item) => item.key));
	return [...leads, ...notShown(shown, leads).filter((item) => still.has(item.key))];
}
