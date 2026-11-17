export const plans = $state({ open: false });

export function openPlans() {
	plans.open = true;
}

export function closePlans() {
	plans.open = false;
}
