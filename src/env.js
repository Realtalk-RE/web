import { defineEnvVars } from '@sveltejs/kit/env';
import { clerkEnvVars } from 'svelte-clerk/env';

const optional = (description) => ({
	description,
	schema: (value) => value || undefined
});

export const variables = defineEnvVars({
	...clerkEnvVars(),
	PUBLIC_STRIPE_PRICE_ID_MONTHLY: {
		public: true,
		...optional('Stripe Price ID for the monthly membership. Read at runtime, not at build.')
	},
	PUBLIC_STRIPE_PRICE_ID_YEARLY: {
		public: true,
		...optional('Stripe Price ID for the yearly membership. Read at runtime, not at build.')
	},
	PUBLIC_TESTING: {
		public: true,
		...optional(
			'Set to "on" to open beta testing: the /testing list, the right-click comment box and the testing banner. Remove it or set "off" to close it. Read at runtime, not at build.'
		)
	},
	KIT_API_KEY: optional(
		'Kit v4 API key. The Behind the Shine signup (/behind-the-shine/subscribe) saves subscribers to Kit with it.'
	),
	FEEDBACK_WEBHOOK_URL: optional(
		'Where /feedback sends notes: a Slack incoming webhook or any URL that accepts a JSON POST. Without it the feedback page opens the email app instead.'
	),
	CONSULT_WEBHOOK_URL: optional(
		'Where /portfolio/consult sends requests: a Slack incoming webhook or any URL that accepts a JSON POST. Used only when the consult feature is on.'
	),
	MAXMIND_ACCOUNT_ID: optional(
		'MaxMind GeoLite account ID. With the license key, /api/v1/research/near-me guesses a member’s city from their IP address. Free, 1,000 lookups a day.'
	),
	MAXMIND_LICENSE_KEY: optional('MaxMind GeoLite license key, paired with MAXMIND_ACCOUNT_ID.'),
	API_ORIGIN: optional(
		'Origin of the Go API that /api/* is forwarded to, e.g. http://server-realtalk.railway.internal:8080. Defaults to http://localhost:8080 in dev.'
	)
});
