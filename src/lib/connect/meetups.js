import { resolveCity } from './cities.js';

export const MEETUP_LIMITS = { title: 80, spot: 120, notes: 1000 };
export const EVENT_KINDS = [
	{ id: 'meetup', label: 'Meetup', plural: 'Meetups', icon: 'people' },
	{ id: 'tour', label: 'Property tour', plural: 'Property tours', icon: 'home' },
	{ id: 'coffee', label: 'Coffee', plural: 'Coffee', icon: 'chat' }
];
export const DEFAULT_KIND = EVENT_KINDS[0].id;
export const kindOf = (id) => EVENT_KINDS.find((kind) => kind.id === id) ?? EVENT_KINDS[0];
export const DEFAULT_TIME = '18:30';
const DAYS_AHEAD = 90;
const DAY_MS = 86_400_000;
const PREFIX = 'Meetup: ';
const STAYS_LISTED_HOURS = 3;
const FIRST_TIME_MINUTES = 6 * 60;
const LAST_TIME_MINUTES = 22 * 60;
const MONTHS = [
	'January',
	'February',
	'March',
	'April',
	'May',
	'June',
	'July',
	'August',
	'September',
	'October',
	'November',
	'December'
];
const WHEN = /(\w+) (\d{1,2}), (\d{4}) at (\d{1,2}):(\d{2}) (AM|PM)/;

const oneLine = (text) =>
	String(text ?? '')
		.replace(/\s+/g, ' ')
		.trim();
const pad = (number) => String(number).padStart(2, '0');

export function timeLabel(time) {
	const [hour, minute] = time.split(':').map(Number);
	return `${hour % 12 || 12}:${pad(minute)} ${hour < 12 ? 'AM' : 'PM'}`;
}

export const TIME_OPTIONS = Array.from(
	{ length: (LAST_TIME_MINUTES - FIRST_TIME_MINUTES) / 30 + 1 },
	(_, i) => {
		const minutes = FIRST_TIME_MINUTES + i * 30;
		const value = `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
		return { value, label: timeLabel(value) };
	}
);

export function whenLabel(date, time) {
	const [year, month, day] = date.split('-').map(Number);
	const weekday = new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-US', {
		weekday: 'long',
		timeZone: 'UTC'
	});
	return `${weekday}, ${MONTHS[month - 1]} ${day}, ${year} at ${timeLabel(time)}`;
}

function readWhen(text) {
	const found = WHEN.exec(text);
	if (!found) return null;
	const month = MONTHS.indexOf(found[1]) + 1;
	if (!month) return null;
	const hour = (Number(found[4]) % 12) + (found[6] === 'PM' ? 12 : 0);
	return {
		date: `${found[3]}-${pad(month)}-${pad(found[2])}`,
		time: `${pad(hour)}:${found[5]}`
	};
}

export function clockIn(timeZone, now = Date.now()) {
	const parts = Object.fromEntries(
		new Intl.DateTimeFormat('en-US', {
			timeZone: timeZone || undefined,
			hourCycle: 'h23',
			year: 'numeric',
			month: '2-digit',
			day: '2-digit',
			hour: '2-digit',
			minute: '2-digit'
		})
			.formatToParts(new Date(now))
			.map(({ type, value }) => [type, value])
	);
	return {
		date: `${parts.year}-${parts.month}-${parts.day}`,
		time: `${parts.hour}:${parts.minute}`
	};
}

export function dayOptions(timeZone, now = Date.now()) {
	const today = Date.parse(`${clockIn(timeZone, now).date}T00:00:00Z`);
	const days = Array.from({ length: DAYS_AHEAD }, (_, i) => {
		const day = new Date(today + i * DAY_MS);
		return {
			value: day.toISOString().slice(0, 10),
			label: day.toLocaleDateString('en-US', {
				weekday: 'long',
				month: 'long',
				day: 'numeric',
				timeZone: 'UTC'
			})
		};
	});
	return [{ value: '', label: 'Pick a day' }, ...days];
}

const TITLE_ENDINGS = {
	meetup: 'real estate investor meetup',
	tour: 'property tour',
	coffee: 'investor coffee'
};

export function suggestedTitle(city, kind = DEFAULT_KIND) {
	const ending = TITLE_ENDINGS[kindOf(kind).id];
	return city
		? `${city.label.split(',')[0]} ${ending}`
		: ending.replace(/^./, (letter) => letter.toUpperCase());
}

export function meetupProblem({ city, date, time, spot }, now = Date.now()) {
	if (!city) return { field: 'city', message: 'Add the city.' };
	if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { field: 'date', message: 'Pick a day.' };
	const today = clockIn(city.timeZone, now);
	if (`${date} ${time}` <= `${today.date} ${today.time}`)
		return { field: 'date', message: 'Pick a day and time that’s still ahead.' };
	if (!oneLine(spot)) return { field: 'spot', message: 'Add where to meet.' };
	return null;
}

export function meetupBody({ title, kind = DEFAULT_KIND, city, date, time, spot, notes = '' }) {
	const lines = [
		`${PREFIX}${oneLine(title).slice(0, MEETUP_LIMITS.title) || suggestedTitle(city, kind)}`,
		`City: ${city.label}`,
		`When: ${whenLabel(date, time)}`,
		`Where: ${oneLine(spot).slice(0, MEETUP_LIMITS.spot)}`
	];
	if (kind !== DEFAULT_KIND) lines.push(`Type: ${kindOf(kind).label}`);
	const details = notes.trim().slice(0, MEETUP_LIMITS.notes);
	return details ? `${lines.join('\n')}\n\n${details}` : lines.join('\n');
}

export function toMeetup(post) {
	const body = post?.body ?? '';
	if (post?.parentId || post?.articleId || !body.startsWith(PREFIX)) return null;
	const [head, ...rest] = body.split('\n\n');
	const lines = head.split('\n');
	const line = (name) =>
		lines
			.find((text) => text.startsWith(`${name}: `))
			?.slice(name.length + 2)
			.trim() ?? '';
	const when = readWhen(line('When'));
	const city = resolveCity(line('City'));
	const title = lines[0].slice(PREFIX.length).trim();
	if (!when || !city || !title) return null;
	return {
		id: post.id,
		title,
		kind: EVENT_KINDS.find((kind) => kind.label === line('Type'))?.id ?? DEFAULT_KIND,
		city,
		...when,
		spot: line('Where'),
		notes: rest.join('\n\n').trim(),
		host: post.handle,
		hostAvatar: post.avatarSrc ?? '',
		mine: !!post.mine,
		interested: post.likes ?? 0,
		amInterested: post.myReaction === 'like',
		post
	};
}

export function isUpcoming(meetup, now = Date.now()) {
	const cutoff = clockIn(meetup.city.timeZone, now - STAYS_LISTED_HOURS * 3600_000);
	return `${meetup.date} ${meetup.time}` > `${cutoff.date} ${cutoff.time}`;
}

const startsAt = (meetup) => `${meetup.date} ${meetup.time}`;

export const upcomingMeetups = (posts, now = Date.now()) =>
	posts
		.map(toMeetup)
		.filter((meetup) => meetup && isUpcoming(meetup, now))
		.sort((a, b) => startsAt(a).localeCompare(startsAt(b)));

export const bySoonest = (meetups) =>
	[...meetups].sort((a, b) => startsAt(a).localeCompare(startsAt(b)));
