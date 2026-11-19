export const STAFF_NAME = 'RealTalk Staff';
export const STAFF_HANDLE = 'realtalk';
export const STAFF_HREF = '/staff';
export const STAFF_BANNER = '/brand/staff-banner.svg';
export const STAFF_BIO =
	'The RealTalk newsroom. Every story links to its source and date. Spot something wrong? Flag it and we fix it in public.';

export const authorHref = (author) => (author === STAFF_NAME ? STAFF_HREF : '');
