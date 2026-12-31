import { MENU, MENU_EXTRAS, SECTIONS } from '#lib/nav.js';

const SECTION_TASKS = {
	feed: 'Open three stories, save one, then come back. You should land where you left off.',
	watchlist:
		'Add a home and set a reminder on it. Mark it done from the bell. Reload to check it stuck.',
	people: 'Find someone you’d want to meet. Open their profile and follow them.',
	forums: 'Post a question, reply to someone and like a post.',
	analyze: 'Run a deal you know by heart. Check our answer against yours.',
	estimators: 'Try a home you know. Is the number close?',
	doors: 'Add a deal, open it and mark a step done. Reload to check it saved.',
	map: 'Look up the city you know best. Do the numbers match what you see there?',
	learn: 'Start one lesson and finish it. Tell us where you got bored or lost.',
	podcasts: 'Open one thing and play it or read it. Go back and pick another.',
	blog: 'Open one article and one episode. Was the right one easy to find?',
	events: 'Find an event you’d go to. Tap Going, then change the filters.',
	macro: 'Read the page. Tell us which number you didn’t understand.'
};

const PAGE_TASKS = {
	'/analyze': 'Pick the calculator you’d use first. Was it easy to find?',
	'/map': 'Move the map, zoom in and tap a market. Tell us if it feels slow.',
	'/map?compare=AUS': 'Pick two cities. Is it easy to tell which one wins?',
	'/map/markets/compare': 'Compare your city with one you’re curious about.',
	'/map/markets/recommended': 'Do you agree with the picks? Tell us which one is wrong.',
	'/analyze/look-it-up': 'Look up your own address. Check beds, baths and size.',
	'/analyze/build-a-portfolio': 'Add two homes and change one. Do the totals follow?',
	'/analyze/saved': 'Save a result in any calculator. Find it here and open it again.',
	'/analyze/rehab': 'Price a kitchen or a roof you’ve paid for. How far off are we?',
	'/estimators/arv': 'Price a home you know after repairs. Does the value sound right?',
	'/estimators/expenses': 'Try your own ZIP code. Are the yearly bills close?',
	'/estimators/closing-costs': 'Try a home you closed on. How far off are we?',
	'/estimators/capex': 'Add a roof or a furnace you own. Is the yearly amount fair?',
	'/estimators/utilities': 'Try your own ZIP code. Is the bill close to yours?',
	'/blog': 'Open one article and one episode. Was the right one easy to find?',
	'/blog?tab=podcasts': 'Play one episode, then find your way back to the list.',
	'/portfolio': 'Add a home you own. Edit the rent. Check the totals.',
	'/services': 'Which one would you pay for? Which one makes no sense?',
	'/wishlist': 'Add what you want in a home, change it and share it.',
	'/live': 'Open the room. Is it clear when the next show is?',
	'/podcasts?tab=freebies': 'Get one freebie. Did it open?',
	'/behind-the-shine': 'Read the page. Would you sign up? Why or why not?',
	'/guides': 'Open one guide and download it.',
	'/ask': 'Read the page. Is it clear how to ask David something?',
	'/mentorship': 'Read the page. What question did it leave open?',
	'/prices': 'Add a price you paid for a repair. Find it in the list.',
	'/managers': 'Find a property manager. Read a review, then write one.',
	'/trust': 'Read the page. Do you trust our numbers more or less now?',
	'/membership': 'Read the plans. Is it clear what you get? Don’t pay.',
	'/rates': 'Check today’s rate against one your lender gave you.'
};

const ACCOUNT = [
	{
		label: 'Sign up and sign in',
		href: '/auth',
		task: 'Sign out, then sign back in. Tell us if any step felt slow or odd.'
	},
	{
		label: 'Welcome questions',
		href: '/welcome',
		task: 'Answer them all. Tell us which question you wanted to skip.'
	},
	{
		label: 'Personalize Learn',
		href: '/welcome?for=learn',
		task: 'Answer the questions. Does the path at the end fit you?'
	},
	{
		label: 'Your profile',
		href: '/me/profile',
		task: 'Change your photo, name and bio. Reload to check it saved.'
	},
	{
		label: 'Settings',
		href: '/me/settings/account',
		task: 'Turn one setting off and on. Does it stay?'
	},
	{
		label: 'Notifications',
		href: '/me/notifications',
		task: 'Ask someone to reply to your post. Does the alert show up here?'
	},
	{
		label: 'Search',
		href: '/search',
		task: 'Search a city, a person and a topic. Did you find each one?'
	}
];

const withTask = (section, { label, href }) => ({
	label,
	href,
	task: PAGE_TASKS[href] ?? SECTION_TASKS[section] ?? ''
});

function pagesIn(section) {
	const items = MENU.find((group) => group.id === section.id)?.items ?? [];
	return items.some(({ href }) => href === section.href) ? items : [section, ...items];
}

export const TEST_GROUPS = [
	{ id: 'account', label: 'Your account', features: ACCOUNT },
	...SECTIONS.map((section) => ({
		id: section.id,
		label: section.label,
		features: pagesIn(section).map((item) => withTask(section.id, item))
	})),
	{
		id: 'more',
		label: 'Everything else',
		features: MENU_EXTRAS.map((item) => withTask('more', item))
	}
];

export const TEST_FEATURES = TEST_GROUPS.flatMap((group) => group.features);

export const nextToTest = (marks) => TEST_FEATURES.find(({ href }) => !marks[href]);

const marked = (marks, mark) => TEST_FEATURES.filter(({ href }) => marks[href] === mark);

export function countMarks(marks) {
	const works = marked(marks, 'works').length;
	const broken = marked(marks, 'broken').length;
	return { works, broken, left: TEST_FEATURES.length - works - broken };
}

export function resultsMessage(marks) {
	const { works, broken, left } = countMarks(marks);
	const names = (mark) =>
		marked(marks, mark)
			.map(({ label }) => label)
			.join(', ');
	return [
		`Test results: ${works} working, ${broken} broken, ${left} not tried.`,
		...(broken ? [`Broken: ${names('broken')}`] : []),
		...(works ? [`Working: ${names('works')}`] : [])
	].join('\n');
}
