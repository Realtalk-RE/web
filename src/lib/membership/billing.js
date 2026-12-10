import { getToken } from 'svelte-clerk';

const ACCESS_STATUSES = ['active', 'trialing', 'past_due'];
const ENDED_STATUSES = ['canceled', 'incomplete_expired'];

export const hasPlusAccess = (plan) => ACCESS_STATUSES.includes(plan?.status);

export const hasOpenPlan = (plan) => Boolean(plan) && !ENDED_STATUSES.includes(plan.status);

export async function loadPlan() {
	const token = await getToken();
	const res = await fetch('/api/v1/me/billing', {
		headers: { Authorization: `Bearer ${token}` }
	});
	if (!res.ok) throw new Error(`Billing request failed: ${res.status}`);
	return (await res.json()).plan;
}
