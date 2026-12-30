export const REDIRECTS = {
	'/privacy-policy': '/privacy',
	'/terms-conditions': '/terms',
	'/companies': '/podcasts?tab=partners',
	'/contact-us': '/podcasts?tab=partners',
	'/category/mortgage-news': '/topics/rates',
	'/category/real-estate-news': '/',
	'/house-hacking-highlighted-in-the-news': '/',
	'/majority-of-people-believe-we-are-in-a-recession': '/',
	'/one-easy-step-to-help-you-beat-the-competition': '/',
	'/the-money-nerds-podcast-with-whitney-hansen': '/podcasts',
	'/biggerpockets-business-podcast-20-the-questions-you-must-ask-every-potential-hire-with-david-greene':
		'/podcasts',
	'/blog': '/',
	'/freebies': '/guides',
	'/connect': '/people'
};

export function redirectFor(pathname) {
	const key = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
	return REDIRECTS[key.toLowerCase()] ?? null;
}
