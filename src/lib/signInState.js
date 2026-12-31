import { env } from '$env/dynamic/public';

const signInIsOff = () =>
	!env.PUBLIC_CLERK_PUBLISHABLE_KEY && typeof window !== 'undefined' && !window.Clerk;

export const signInKnown = (ctx) => ctx.isLoaded || signInIsOff();
