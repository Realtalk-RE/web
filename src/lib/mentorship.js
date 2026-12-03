// The programs on the Mentorship page, from the Master Spec ("RT Coaching Hub") and the
// GreeneHouse setup tab. Prices and links need David's OK before launch (docs/server-todo.md,
// "Waiting on David"). GreeneHouse checkout opens when David says go; until then it's a waitlist.

const ASK = (subject) => `mailto:info@davidgreene24.com?subject=${encodeURIComponent(subject)}`;

export const PROGRAMS = [
	{
		id: 'greenehouse',
		icon: 'growth',
		name: 'The GreeneHouse',
		tagline: 'Group coaching without the guru.',
		price: '$149/month or $1,490/year, with Elite membership included',
		points: [
			'12-week tracks: house hacking, BRRRR, short-term rentals, long-distance investing',
			'A weekly coach call with deal reviews, and a monthly Q&A with David',
			'A private forum for your track and an accountability pod in your market',
			'Month to month. Cancel anytime. 30-day money-back guarantee.'
		],
		cta: { label: 'Join the waitlist', href: ASK('GreeneHouse waitlist') }
	},
	{
		id: 'mastermind',
		icon: 'people',
		name: 'The DG Mastermind',
		tagline: 'Get in the room with David.',
		price: '$249/month',
		points: [
			'Weekly group calls with David',
			'Member deal reviews and portfolio architecture',
			'Mindset coaching and special guest interviews',
			'A private member community'
		],
		cta: { label: 'Apply at davidgreenemastermind.com', href: 'https://davidgreenemastermind.com' }
	},
	{
		id: 'spartan-league',
		icon: 'shield',
		name: 'The Spartan League',
		tagline: 'Build a fortress of faith.',
		price: '',
		points: [
			'A faith group for disciples, led by David',
			'Weekly Zoom call, Thursdays at 5 PM Pacific',
			'Scripture study and a Discord community'
		],
		cta: { label: 'Join at SpartanLeague.com', href: 'https://spartanleague.com' }
	},
	{
		id: 'one-on-one',
		icon: 'chat',
		name: '1-on-1 with David',
		tagline: 'A portfolio review and a strategy call, just you and David.',
		price: '',
		points: ['Limited spots. Tell us what you want to work on and we’ll reply with availability.'],
		cta: { label: 'Ask about availability', href: ASK('1-on-1 with David') }
	}
];
