const ASK = (subject) => `mailto:info@davidgreene24.com?subject=${encodeURIComponent(subject)}`;

export const PROGRAMS = [
	{
		id: 'greenehouse',
		name: 'The GreeneHouse',
		tagline: 'Group coaching without the guru.',
		price: '$149/month',
		priceNote: 'or $1,490/year, with Elite membership included',
		points: [
			'12-week tracks: house hacking, BRRRR, short-term rentals, long-distance investing',
			'Weekly coach call with deal reviews, monthly Q&A with David',
			'Private track forum and a local accountability pod',
			'Cancel anytime, 30-day money-back guarantee'
		],
		cta: { label: 'Join the waitlist', href: ASK('GreeneHouse waitlist') }
	},
	{
		id: 'mastermind',
		name: 'The DG Mastermind',
		tagline: 'Get in the room with David.',
		price: '$249/month',
		points: [
			'Weekly group calls with David',
			'Deal reviews and portfolio architecture',
			'Mindset coaching and guest interviews',
			'Private member community'
		],
		cta: {
			label: 'Apply',
			site: 'davidgreenemastermind.com',
			href: 'https://davidgreenemastermind.com'
		}
	},
	{
		id: 'spartan-league',
		name: 'The Spartan League',
		tagline: 'Build a fortress of faith.',
		points: [
			'Faith group for disciples, led by David',
			'Weekly Zoom call, Thursdays at 5 PM Pacific',
			'Scripture study and a Discord community'
		],
		cta: { label: 'Join', site: 'SpartanLeague.com', href: 'https://spartanleague.com' }
	},
	{
		id: 'one-on-one',
		name: '1-on-1 with David',
		tagline: 'Just you and David.',
		points: [
			'A portfolio review and a strategy call',
			'Limited spots. Tell us what you want to work on.'
		],
		cta: { label: 'Ask about availability', href: ASK('1-on-1 with David') }
	}
];
