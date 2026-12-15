import { findNearMe } from '#lib/learn/markets/data.js';
import { readMemberCities } from '#lib/member.js';
import { cityForTimeZone, marketForCityId, nearestCity } from './findMarket.js';

const LOCATION_TIMEOUT_MS = 10000;
const LOCATION_MAX_AGE_MS = 600000;
const ADDRESS_WAIT_MS = 2500;

const wait = (ms) => new Promise((resolve) => setTimeout(() => resolve(null), ms));

export async function cityFromLocation() {
	const { coords } = await new Promise((resolve, reject) => {
		if (!navigator.geolocation) {
			reject(new Error('unsupported'));
			return;
		}
		navigator.geolocation.getCurrentPosition(resolve, reject, {
			timeout: LOCATION_TIMEOUT_MS,
			maximumAge: LOCATION_MAX_AGE_MS
		});
	});
	return nearestCity({ lat: coords.latitude, lon: coords.longitude });
}

async function cityFromAllowedLocation() {
	try {
		const permission = await navigator.permissions.query({ name: 'geolocation' });
		return permission.state === 'granted' ? await cityFromLocation() : null;
	} catch {
		return null;
	}
}

async function cityFromAddress() {
	const found = await Promise.race([findNearMe(), wait(ADDRESS_WAIT_MS)]);
	return Number.isFinite(found?.place?.lat) ? nearestCity(found.place) : null;
}

const cityFromTimeZone = () =>
	cityForTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone ?? '');

export async function guessCity() {
	const saved = readMemberCities().map(marketForCityId).find(Boolean);
	if (saved) return { market: saved, from: 'saved' };
	const exact = await cityFromAllowedLocation();
	if (exact) return { market: exact, from: 'location' };
	const address = await cityFromAddress();
	if (address) return { market: address, from: 'address' };
	const area = cityFromTimeZone();
	return area ? { market: area, from: 'area' } : null;
}
