const strategyFor = (identifierType) => (identifierType === 'email' ? 'email_code' : 'phone_code');

export const errorMessage = (err) => err?.errors?.[0]?.message ?? 'Something went wrong';

export const termsAcceptance = () => ({ termsAcceptedAt: new Date().toISOString() });

const isNewUser = (err) => err?.errors?.some((e) => e.code === 'form_identifier_not_found');

export async function finalize(clerk, createdSessionId) {
	await clerk.setActive({ session: createdSessionId, redirectUrl: '/me' });
}

export async function sendCode(clerk, { identifier, identifierType }) {
	const strategy = strategyFor(identifierType);
	const idField = identifierType === 'email' ? 'emailAddressId' : 'phoneNumberId';
	const createField = identifierType === 'email' ? 'emailAddress' : 'phoneNumber';

	try {
		const signIn = clerk.client.signIn;
		const { supportedFirstFactors } = await signIn.create({ identifier });
		const factor = supportedFirstFactors?.find((f) => f.strategy === strategy);

		if (!factor) {
			throw Object.assign(new Error(`${strategy} is not enabled for this account.`), {
				errors: [{ message: `This account can't sign in with ${identifierType} codes.` }]
			});
		}

		await signIn.prepareFirstFactor({ strategy, [idField]: factor[idField] });
		return 'signIn';
	} catch (err) {
		if (!isNewUser(err)) throw err;

		const signUp = clerk.client.signUp;
		await signUp.create({ [createField]: identifier, unsafeMetadata: termsAcceptance() });
		await (identifierType === 'email'
			? signUp.prepareEmailAddressVerification({ strategy: 'email_code' })
			: signUp.preparePhoneNumberVerification());
		return 'signUp';
	}
}

export function verifyCode(clerk, { pendingResource, identifierType, code }) {
	const strategy = strategyFor(identifierType);
	const client = clerk.client[pendingResource];

	if (pendingResource === 'signIn') return client.attemptFirstFactor({ strategy, code });

	return identifierType === 'email'
		? client.attemptEmailAddressVerification({ code })
		: client.attemptPhoneNumberVerification({ code });
}

export function continueWith(clerk, oauthStrategy) {
	return clerk.client.signIn.authenticateWithRedirect({
		strategy: oauthStrategy,
		redirectUrl: `${window.location.origin}/auth/sso-callback`,
		redirectUrlComplete: '/me',
		unsafeMetadata: termsAcceptance()
	});
}
