export const NOTE_KINDS = [
	{
		id: 'broken',
		label: 'Broken',
		ask: 'What happened?',
		tips: [
			'Say what you clicked, what you saw and what you expected.',
			'If a number is wrong, give us the right one and where you got it.',
			'Tell us if it happens every time or just once.'
		]
	},
	{
		id: 'confusing',
		label: 'Confusing',
		ask: 'What confused you?',
		tips: [
			'Tell us what you thought it would do.',
			'Point at the exact word, button or number.',
			'Give us the words you’d use: “Change X to Y.”'
		]
	},
	{
		id: 'idea',
		label: 'Idea',
		ask: 'What would make this better?',
		tips: [
			'Start with what you were trying to get done.',
			'Ask for one change per comment.',
			'Seen it done well somewhere else? Tell us where.'
		]
	}
];

const LIMITS = { page: 200, spot: 120, fix: 1000, tester: 80, screen: 40 };
const SPOT_LENGTH = 80;
const NAMED =
	'button, a, input, select, textarea, img, label, h1, h2, h3, h4, p, li, td, th, [aria-label]';

const squash = (text) =>
	String(text ?? '')
		.replace(/\s+/g, ' ')
		.trim();

export const noteKind = (id) => NOTE_KINDS.find((kind) => kind.id === id);

export function cleanDetails(body) {
	const details = Object.fromEntries(
		Object.entries(LIMITS).map(([field, limit]) => [
			field,
			(field === 'fix' ? String(body?.[field] ?? '').trim() : squash(body?.[field])).slice(0, limit)
		])
	);
	return { ...details, kind: noteKind(body?.kind)?.id ?? '' };
}

export function noteText({ message, email, page, kind, spot, fix, tester, screen }) {
	const title = noteKind(kind)?.label;
	return [
		`RealTalk feedback${title ? ` · ${title}` : ''}`,
		message,
		...(fix ? [`\nHow to fix it: ${fix}`] : []),
		`\nFrom: ${[tester, email].filter(Boolean).join(', ') || 'not given'}`,
		`Page: ${page || 'not given'}`,
		...(spot ? [`Spot: ${spot}`] : []),
		...(screen ? [`Screen: ${screen}`] : [])
	].join('\n');
}

export function describeSpot(target) {
	const named = target?.closest?.(NAMED);
	if (!named) return '';
	const words =
		named.getAttribute('aria-label') ||
		named.getAttribute('alt') ||
		named.getAttribute('placeholder') ||
		named.textContent;
	return squash(words).slice(0, SPOT_LENGTH);
}
