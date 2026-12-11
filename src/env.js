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
	KIT_API_KEY: optional(
		'Kit v4 API key. The Behind the Shine signup (/behind-the-shine/subscribe) saves subscribers to Kit with it.'
	),
	API_ORIGIN: optional(
		'Origin of the Go API that /api/* is forwarded to, e.g. http://server-realtalk.railway.internal:8080. Defaults to http://localhost:8080 in dev.'
	)
});
