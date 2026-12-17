export const FED_SCHEDULE_SOURCE =
	'https://www.federalreserve.gov/monetarypolicy/fomccalendars.htm';

export const FED_DECISIONS = [
	{ meeting: 'January 26–27, 2027', decisionAt: '2027-01-27T19:00:00Z' },
	{ meeting: 'March 16–17, 2027', decisionAt: '2027-03-17T18:00:00Z' },
	{ meeting: 'April 27–28, 2027', decisionAt: '2027-04-28T18:00:00Z' },
	{ meeting: 'June 8–9, 2027', decisionAt: '2027-06-09T18:00:00Z' },
	{ meeting: 'July 27–28, 2027', decisionAt: '2027-07-28T18:00:00Z' },
	{ meeting: 'September 14–15, 2027', decisionAt: '2027-09-15T18:00:00Z' },
	{ meeting: 'November 16–17, 2027', decisionAt: '2027-11-17T19:00:00Z' },
	{ meeting: 'January 25–26, 2028', decisionAt: '2028-01-26T19:00:00Z' }
];

export const LAST_DECISION = {
	date: 'December 9, 2026',
	verdict: 'RAISED',
	rate: '4.00%–4.25%',
	lead: 'Up a quarter point, the second hike of 2026',
	takeaway: 'The vote was 12–0. Officials expect about two more hikes in 2027.',
	source: 'Federal Reserve, December 9, 2026',
	recapSlug: ''
};

const DAY = 86400000;

export function currentFedRate(now = Date.now(), last = LAST_DECISION) {
	const recorded = Date.parse(last.date) + DAY;
	const outdated = FED_DECISIONS.some((d) => {
		const at = Date.parse(d.decisionAt);
		return at > recorded && at <= now;
	});
	return outdated ? '' : last.rate;
}

export const nextDecision = (now = Date.now()) =>
	FED_DECISIONS.find((d) => Date.parse(d.decisionAt) > now) ?? null;

export function countdown(iso, now = Date.now()) {
	const ms = Math.max(0, Date.parse(iso) - now);
	const minutes = Math.floor(ms / 60000);
	return {
		days: Math.floor(minutes / 1440),
		hours: Math.floor((minutes % 1440) / 60),
		minutes: minutes % 60
	};
}
