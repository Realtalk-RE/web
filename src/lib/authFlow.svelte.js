import {
	continueWith as startOAuth,
	errorMessage,
	finalize,
	sendCode as requestCode,
	verifyCode as submitCode
} from '#lib/auth';
import { afterSignInPath } from '#lib/onboarding/flow.js';

export function createAuthFlow({ clerk, next = () => '', ondone }) {
	let email = $state('');
	let code = $state('');
	let error = $state('');
	let step = $state('form');
	let pendingResource = $state('signIn');
	let busy = $state(false);

	async function sendCode(event) {
		event?.preventDefault();
		if (busy) return;
		if (!email.trim()) {
			error = 'Enter your email.';
			return;
		}
		error = '';
		busy = true;
		try {
			pendingResource = await requestCode(clerk(), email.trim());
			step = 'code';
		} catch (err) {
			error = errorMessage(err);
		} finally {
			busy = false;
		}
	}

	async function verifyCode(event) {
		event?.preventDefault();
		if (busy) return;
		if (!code.trim()) {
			error = 'Enter the code we emailed you.';
			return;
		}
		error = '';
		busy = true;
		try {
			const attempt = await submitCode(clerk(), { pendingResource, code });
			if (attempt.status === 'complete') {
				const destination =
					pendingResource === 'signUp' ? '/start' : next() || afterSignInPath(localStorage);
				await finalize(clerk(), attempt.createdSessionId, destination);
				ondone?.();
			} else {
				error = `Additional steps required (${attempt.status}).`;
			}
		} catch (err) {
			error = errorMessage(err);
		} finally {
			busy = false;
		}
	}

	function startOver() {
		step = 'form';
		code = '';
		error = '';
	}

	function reset() {
		startOver();
		email = '';
		busy = false;
	}

	function continueWith(strategy) {
		startOAuth(clerk(), strategy, next() || undefined);
	}

	return {
		get email() {
			return email;
		},
		set email(value) {
			email = value;
		},
		get code() {
			return code;
		},
		set code(value) {
			code = value;
		},
		get error() {
			return error;
		},
		get step() {
			return step;
		},
		get busy() {
			return busy;
		},
		sendCode,
		verifyCode,
		startOver,
		reset,
		continueWith
	};
}
