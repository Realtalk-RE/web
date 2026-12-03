// Old addresses that should land somewhere on the new site, sent as permanent (301) redirects
// by src/hooks.server.js. Keys have no trailing slash. The old WordPress pages below come from
// the Internet Archive's record of realtalkrealestate.com; add any others David or Jason know.
export const REDIRECTS = {
	'/privacy-policy': '/privacy',
	'/terms-conditions': '/terms',
	'/contact-us': '/companies',
	'/category/mortgage-news': '/topics/rates',
	'/category/real-estate-news': '/',
	'/house-hacking-highlighted-in-the-news': '/',
	'/majority-of-people-believe-we-are-in-a-recession': '/',
	'/one-easy-step-to-help-you-beat-the-competition': '/',
	'/the-money-nerds-podcast-with-whitney-hansen': '/podcasts',
	'/biggerpockets-business-podcast-20-the-questions-you-must-ask-every-potential-hire-with-david-greene':
		'/podcasts',
	'/blog': '/',
	'/freebies': '/guides'
};

/** Where an old path should go now, or null. */
export function redirectFor(pathname) {
	const key = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
	return REDIRECTS[key.toLowerCase()] ?? null;
}
