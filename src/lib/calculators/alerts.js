export const ALERTS = [
	{
		id: 'deals',
		label: 'When my saved deals change',
		note: 'HUD rents, local contractor pay or rates move enough to change a saved deal’s cash flow by $50 a month or more.'
	},
	{
		id: 'goal',
		label: 'My freedom number, once a month',
		note: 'How much closer you got, from your last freedom number and when-can-I-buy results.'
	}
];

const STORE = 'rt_analyze_alerts';

export function readAlerts() {
	try {
		const saved = JSON.parse(localStorage.getItem(STORE) ?? '{}');
		return Object.fromEntries(ALERTS.map((a) => [a.id, saved?.[a.id] === true]));
	} catch {
		return Object.fromEntries(ALERTS.map((a) => [a.id, false]));
	}
}

export function writeAlert(id, on) {
	const next = { ...readAlerts(), [id]: on };
	try {
		localStorage.setItem(STORE, JSON.stringify(next));
	} catch {
		return next;
	}
	return next;
}
