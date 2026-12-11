export const FIRST_PAGE = 8;
export const PAGE_SIZE = 6;

export function pageAt(list, cursor, first = FIRST_PAGE, size = PAGE_SIZE) {
	return list.slice(cursor, cursor + (cursor === 0 ? first : size));
}

export const hasMoreAt = (list, cursor) => cursor < list.length;

export const listKey = (list) => list.map((item) => item.id).join('|');
