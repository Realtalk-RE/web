import { BOOKS, SOCIALS } from '#lib/podcasts/media.js';

const linkTo = (name) => SOCIALS.find((social) => social.name === name)?.href ?? '';

export const FOUNDER = {
	handle: 'david',
	bio: `Owner of RealTalk and host of The David Greene Show. Author of ${BOOKS.length} real estate books, including BRRRR and Better Than Cash Flow.`,
	instagram: linkTo('Instagram'),
	linkedin: linkTo('LinkedIn'),
	x: linkTo('X'),
	youtube: linkTo('YouTube')
};

const FOUNDER_HANDLES = [FOUNDER.handle, 'davidgreene24'];

export function withFounder(profile) {
	if (!FOUNDER_HANDLES.includes(profile?.handle)) return profile;
	const filled = { ...profile };
	for (const [key, value] of Object.entries(FOUNDER)) filled[key] = profile[key] || value;
	return filled;
}
