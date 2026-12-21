import { afterSignInPath, pendingProperty } from './onboarding/flow.js';
import { hasMemberAnswers } from './member.js';

const EMAIL_STRATEGY = 'email_code';

export const errorMessage = (err) => err?.errors?.[0]?.message ?? 'Something went wrong';

export const termsAcceptance = () => ({ termsAcceptedAt: new Date().toISOString() });

const isNewUser = (err) => err?.errors?.some((e) => e.code === 'form_identifier_not_found');

export function safeNext(raw) {
	if (typeof raw !== 'string' || !raw.startsWith('/') || raw.startsWith('//')) return '';
	if (/^\/auth(\/|\?|$)/.test(raw)) return '';
	return raw;
}

export function signInHref(next) {
	const here =
		next ??
		(typeof window === 'undefined'
			? ''
			: `${window.location.pathname}${window.location.search}${window.location.hash}`);
	const safe = safeNext(here);
	return safe && safe !== '/' ? `/auth?next=${encodeURIComponent(safe)}` : '/auth';
}

export const welcomeHref = (next) => `/welcome?next=${encodeURIComponent(safeNext(next) || '/')}`;

export const afterOnboardingPath = (destination, storage) =>
	pendingProperty(storage) ? '/start' : safeNext(destination) || '/';

export const signedInPath = (next, storage) => safeNext(next) || afterSignInPath(storage);

export function signedUpPath(next, storage) {
	const resume = safeNext(next) || (pendingProperty(storage) ? '/start' : '/');
	return hasMemberAnswers() ? resume : welcomeHref(resume);
}

export async function finalize(clerk, createdSessionId, redirectUrl) {
	await clerk.setActive({ session: createdSessionId, redirectUrl });
}

export async function sendCode(clerk, email) {
	try {
		const signIn = clerk.client.signIn;
		const { supportedFirstFactors } = await signIn.create({ identifier: email });
		const factor = supportedFirstFactors?.find((f) => f.strategy === EMAIL_STRATEGY);

		if (!factor) {
			throw Object.assign(new Error(`${EMAIL_STRATEGY} is not enabled for this account.`), {
				errors: [{ message: "This account can't sign in with email codes." }]
			});
		}

		await signIn.prepareFirstFactor({
			strategy: EMAIL_STRATEGY,
			emailAddressId: factor.emailAddressId
		});
		return 'signIn';
	} catch (err) {
		if (!isNewUser(err)) throw err;

		const signUp = clerk.client.signUp;
		await signUp.create({ emailAddress: email, unsafeMetadata: termsAcceptance() });
		await signUp.prepareEmailAddressVerification({ strategy: EMAIL_STRATEGY });
		return 'signUp';
	}
}

export function verifyCode(clerk, { pendingResource, code }) {
	if (pendingResource === 'signIn') {
		return clerk.client.signIn.attemptFirstFactor({ strategy: EMAIL_STRATEGY, code });
	}

	return clerk.client.signUp.attemptEmailAddressVerification({ code });
}

export function continueWith(clerk, oauthStrategy, next) {
	const back = safeNext(next);
	const query = back ? `?next=${encodeURIComponent(back)}` : '';
	return clerk.client.signIn.authenticateWithRedirect({
		strategy: oauthStrategy,
		redirectUrl: `${window.location.origin}/auth/sso-callback${query}`,
		redirectUrlComplete: signedInPath(next, window.localStorage),
		unsafeMetadata: termsAcceptance()
	});
}
