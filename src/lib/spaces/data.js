// Mocked until apps/server exposes real Spaces endpoints (directory + per-room presence over
// a WebSocket — being built separately). Shaped to match the eventual /api/v1/spaces response
// so swapping listRooms/getRoom for a real fetch is a localized change, not a rewrite.
import { cached } from '#lib/cache.js';

const rooms = [
	{
		id: 'phx-rents',
		title: 'Phoenix rents: where the floor actually is',
		live: true,
		listenerCount: 184,
		hosts: [
			{ src: '', alt: 'Dana Morales' },
			{ src: '', alt: 'Ravi Patel' }
		],
		speakers: [
			{ id: 'dana', name: 'Dana Morales', role: 'host' },
			{ id: 'ravi', name: 'Ravi Patel', role: 'host' },
			{ id: 'sam', name: 'Sam Ortiz', role: 'speaker' }
		],
		listeners: Array.from({ length: 12 }, (_, i) => ({ id: `l${i}`, name: `Listener ${i + 1}` }))
	},
	{
		id: 'rate-watch',
		title: 'Rate watch: live as the Fed decision drops',
		live: false,
		scheduledLabel: 'Starts 4:00 PM',
		listenerCount: 0,
		hosts: [{ src: '', alt: 'Ravi Patel' }],
		speakers: [{ id: 'ravi', name: 'Ravi Patel', role: 'host' }],
		listeners: []
	}
];

export function listRooms() {
	return cached('spaces:list', async () => rooms);
}

export function getRoom(id) {
	return cached(`spaces:room:${id}`, async () => rooms.find((room) => room.id === id) ?? null);
}
