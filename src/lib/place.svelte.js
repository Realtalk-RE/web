const STORAGE_KEY = 'rt-place';
const LOCATION_TIMEOUT_MS = 10000;
const LOCATION_MAX_AGE_MS = 600000;

function readStoredPlace() {
	try {
		const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
		return stored && typeof stored.city === 'string' && stored.city ? stored : null;
	} catch {
		return null;
	}
}

function storePlace(next) {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
	} catch {
		return;
	}
}

function currentPosition() {
	return new Promise((resolve, reject) => {
		if (typeof navigator === 'undefined' || !navigator.geolocation) {
			reject(new Error('unsupported'));
			return;
		}
		navigator.geolocation.getCurrentPosition(resolve, reject, {
			timeout: LOCATION_TIMEOUT_MS,
			maximumAge: LOCATION_MAX_AGE_MS
		});
	});
}

async function lookUpPlace({ latitude, longitude }) {
	const query = new URLSearchParams({ lat: String(latitude), lon: String(longitude) });
	const res = await fetch(`/api/v1/geo/reverse?${query}`);
	if (!res.ok) throw new Error('lookup failed');
	const body = await res.json();
	return { city: body.city, region: body.region, country: body.country };
}

const storedPlace = typeof localStorage === 'undefined' ? null : readStoredPlace();
let place = $state(storedPlace);
let status = $state(storedPlace ? 'found' : 'idle');

async function request() {
	if (status === 'asking') return place;
	status = 'asking';
	try {
		const { coords } = await currentPosition();
		place = await lookUpPlace(coords);
		storePlace(place);
		status = 'found';
	} catch (err) {
		status = err?.code === 1 ? 'denied' : 'failed';
	}
	return place;
}

export const userPlace = {
	get place() {
		return place;
	},
	get status() {
		return status;
	},
	request
};
