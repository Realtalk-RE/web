import { calculationFor, readCard } from './dealCard.js';

export const CONTACT_ROLES = [
	{ id: 'agent', label: 'Agent' },
	{ id: 'owner', label: 'Owner' },
	{ id: 'wholesaler', label: 'Wholesaler' }
];

export const roleLabel = (role) => CONTACT_ROLES.find((r) => r.id === role)?.label ?? '';

export function dayText(day) {
	if (!day) return '';
	return new Date(`${day}T00:00:00Z`).toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric',
		timeZone: 'UTC'
	});
}

export function watchRow(deal) {
	return {
		id: deal.id,
		title: deal.address || deal.title,
		image: deal.image ?? '',
		strategy: readCard(calculationFor(deal)).calculator.name,
		openLabel: `${deal.address || deal.title}. Open details`,
		deal,
		metrics: { lastContact: deal.lastContact ? Date.parse(deal.lastContact) : null }
	};
}
