const DAY_MS = 86400000;

export const card = (kind, data, id = data?.id ?? kind) => ({ key: `${kind}:${id}`, kind, data });

export function countdown(date, now = Date.now()) {
	const days = Math.round((Date.parse(date) - now) / DAY_MS);
	if (days <= 0) return 'Today';
	if (days === 1) return 'Tomorrow';
	return `In ${days} days`;
}

export function calendarCard(events, now = Date.now()) {
	const upcoming = (events ?? [])
		.filter((e) => Date.parse(e.date) >= now - DAY_MS)
		.sort(
			(a, b) =>
				(b.impact === 'high') - (a.impact === 'high') || Date.parse(a.date) - Date.parse(b.date)
		)
		.slice(0, 5);
	return upcoming.length ? card('calendar', { id: upcoming[0].id, events: upcoming }) : null;
}

export function btsCard(issue, now = Date.now()) {
	if (!issue) return null;
	const sent = Date.parse(issue.sentAt);
	if (!Number.isFinite(sent) || now - sent > 7 * DAY_MS) return null;
	return card('bts', issue);
}

export function nextSpartanCall(now = Date.now()) {
	const pacificOffset = (at) => {
		const name = new Intl.DateTimeFormat('en-US', {
			timeZone: 'America/Los_Angeles',
			timeZoneName: 'shortOffset'
		})
			.formatToParts(at)
			.find((p) => p.type === 'timeZoneName')?.value;
		const m = /GMT([+-]\d+)/.exec(name ?? '');
		return m ? Number(m[1]) : -8;
	};
	for (let d = 0; d <= 7; d += 1) {
		const parts = Object.fromEntries(
			new Intl.DateTimeFormat('en-US', {
				timeZone: 'America/Los_Angeles',
				weekday: 'short',
				year: 'numeric',
				month: '2-digit',
				day: '2-digit'
			})
				.formatToParts(new Date(now + d * DAY_MS))
				.map((p) => [p.type, p.value])
		);
		if (parts.weekday !== 'Thu') continue;
		const guess = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), 17);
		const at = guess - pacificOffset(guess) * 3600000;
		if (at > now) return at;
	}
	return null;
}

const eventTime = (at) =>
	new Date(at).toLocaleString('en-US', {
		weekday: 'short',
		month: 'short',
		day: 'numeric',
		hour: 'numeric',
		minute: '2-digit',
		timeZoneName: 'short'
	});

export function liveCard(events, now = Date.now()) {
	const rows = (events ?? [])
		.filter((e) => Date.parse(e.startsAt) > now)
		.sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))
		.slice(0, 4)
		.map((e) => ({
			id: e.id,
			time: eventTime(Date.parse(e.startsAt)),
			headline: e.show ? `${e.show}: ${e.title}` : e.title,
			href: e.href
		}));
	if (!rows.length) return null;
	const spartan = nextSpartanCall(now);
	if (spartan)
		rows.push({
			id: 'spartan-league',
			time: eventTime(spartan),
			headline: 'Also from David · Spartan League: Faith Support for Investors',
			href: 'https://spartanleague.com'
		});
	return card('live', { id: rows[0].id, rows });
}

export function conceptCards(concepts, now = Date.now(), count = 3) {
	const total = concepts?.length ?? 0;
	const shown = Math.min(count, total);
	const day = Math.floor(now / DAY_MS);
	return Array.from({ length: shown }, (_, n) =>
		card('concept', concepts[(day + Math.floor((n * total) / shown)) % total])
	);
}

export function factCard(facts, strategies = [], now = Date.now()) {
	if (!facts?.length) return null;
	const matching = facts.filter((f) => strategies.some((s) => f.topic?.includes(s)));
	const pool = matching.length ? matching : facts;
	return card('fact', pool[Math.floor(now / DAY_MS) % pool.length]);
}

export function propertyCard(betterGuests, getaway) {
	if (getaway)
		return card('property', {
			...getaway,
			label: 'Property of the week · Coast to Coast Getaways',
			facts: []
		});
	const p = betterGuests?.featured;
	return p ? card('property', { ...p, label: 'Property of the week · Better-Guests' }) : null;
}

export const SAMPLE_MAKEOVER = {
	id: 'sample',
	title: '6 Logan Circle, Washington, D.C.',
	meta: 'The same house before and after its restoration. Photos: National Park Service',
	before: '/homes/logan-circle-before.webp',
	after: '/homes/logan-circle-after.webp',
	ratio: '4 / 5',
	href: ''
};

export const makeoverCard = (makeover) => card('makeover', makeover ?? SAMPLE_MAKEOVER);

export const siteCard = (news) =>
	card(
		'tool',
		{
			id: `site-${news.title}`,
			icon: 'star',
			title: `New: ${news.title}`,
			body: news.note,
			href: news.href
		},
		`site-${news.title}`
	);
