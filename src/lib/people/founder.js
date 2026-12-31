import { BOOKS } from '#lib/podcasts/media.js';

export const FOUNDER = {
	handle: 'david',
	bio: `Owner of RealTalk and host of The David Greene Show. Author of ${BOOKS.length} real estate books, including BRRRR and Better Than Cash Flow.`,
	instagram: 'davidgreene24',
	linkedin: 'davidgreene24',
	x: 'davidgreene24',
	youtube: 'davidgreene24'
};

export function withFounder(profile) {
	if (profile?.handle !== FOUNDER.handle) return profile;
	const filled = { ...profile };
	for (const [key, value] of Object.entries(FOUNDER)) filled[key] = profile[key] || value;
	return filled;
}
