import { marketSpot } from './geocode.js';

export const TOWN_OPTIONS = [
	{ id: 'private', label: 'Private' },
	{ id: 'area', label: 'Neighborhood' },
	{ id: 'exact', label: 'Exact' }
];

export const TOWN_NOTES = {
	private: 'Only you can see your town.',
	area: 'Anyone with the link sees your homes placed about a kilometre off, with no names.',
	exact: 'Anyone with the link sees your homes on their real spots, with their names.'
};

export function townLink(origin, handle) {
	return `${origin}/town/${encodeURIComponent(handle)}`;
}

export function townChoice(visibility) {
	return visibility === 'area' || visibility === 'exact' ? visibility : 'private';
}

export function visibilityBody(choice) {
	return choice === 'area' || choice === 'exact' ? choice : null;
}

export function publicTownHomes(town) {
	return (town?.homes ?? []).flatMap((home) => {
		const spot =
			Number.isFinite(home.latitude) && Number.isFinite(home.longitude)
				? { lat: home.latitude, lon: home.longitude }
				: marketSpot(home);
		if (!spot) return [];
		return [
			{
				id: home.id,
				title: home.name || 'Home',
				propertyType: home.type,
				price: 0,
				rent: 0,
				units: Math.max(1, Number(home.units) || 1),
				market: home.market,
				lat: spot.lat,
				lon: spot.lon
			}
		];
	});
}

export function savedSpots(properties) {
	return new Map(
		properties
			.filter((p) => Number.isFinite(p.latitude) && Number.isFinite(p.longitude))
			.map((p) => [p.id, { lat: p.latitude, lon: p.longitude }])
	);
}

export function townFileName(handle) {
	return `${String(handle).replace(/[^a-z0-9_-]/gi, '')}-town.png`;
}
