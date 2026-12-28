export const engagement = (p) =>
	p.likes + p.bulls + p.bears + p.comments * 2 + p.reposts + p.shares;
const HOURS_MS = 3600000;
const RELEVANCE_AGE_OFFSET_HOURS = 2;
const RELEVANCE_DECAY = 1.5;

export function relevance(p, now) {
	const hours = Math.max(0, (now - new Date(p.createdAt).getTime()) / HOURS_MS);
	return (engagement(p) + 1) / Math.pow(hours + RELEVANCE_AGE_OFFSET_HOURS, RELEVANCE_DECAY);
}
