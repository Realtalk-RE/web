import { afterSignInPath } from './onboarding/flow.js';

const EMAIL_STRATEGY = 'email_code';

export const errorMessage = (err) => err?.errors?.[0]?.message ?? 'Something went wrong';

const isNewUser = (err) => err?.errors?.some((e) => e.code === 'form_identifier_not_found');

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
		await signUp.create({ emailAddress: email });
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

export function continueWith(
	clerk,
	oauthStrategy,
	redirectUrlComplete = afterSignInPath(window.localStorage)
) {
	return clerk.client.signIn.authenticateWithRedirect({
		strategy: oauthStrategy,
		redirectUrl: `${window.location.origin}/auth/sso-callback`,
		redirectUrlComplete
	});
}
