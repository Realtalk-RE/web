export const TINT_COUNT = 6;
export const ELSEWHERE = 'ELSE';

const MAX_VEHICLES = 14;
const BASE_VEHICLES = 3;
const TRAIN_UNLOCK = 3;
const PLANE_UNLOCK = 2;
const MARINA_UNLOCK = 2;
const MAX_MARINAS = 2;
const MAX_YACHTS = 3;
const MAX_TRAIN_CARS = 5;
const PROPERTIES_PER_MARINA = 2;
const PROPERTIES_PER_TRAIN_CAR = 3;

export const PROFILES = {
	PHX: {
		name: 'Phoenix',
		tint: 0,
		cactus: true,
		fleet: ['sedan', 'truck', 'van'],
		rail: true,
		air: true,
		water: false
	},
	AUS: {
		name: 'Austin',
		tint: 1,
		cactus: false,
		fleet: ['sedan', 'van', 'sedan'],
		rail: false,
		air: false,
		water: true
	},
	DFW: {
		name: 'Dallas–Fort Worth',
		tint: 2,
		cactus: false,
		fleet: ['truck', 'sedan', 'bus'],
		rail: true,
		air: true,
		water: false
	},
	IND: {
		name: 'Indianapolis',
		tint: 3,
		cactus: false,
		fleet: ['truck', 'sedan', 'van'],
		rail: true,
		air: false,
		water: false
	},
	LAS: {
		name: 'Las Vegas',
		tint: 4,
		cactus: true,
		fleet: ['sedan', 'bus', 'van'],
		rail: false,
		air: true,
		water: true
	}
};

const ELSEWHERE_PROFILE = {
	name: 'Elsewhere',
	tint: 5,
	cactus: false,
	fleet: ['sedan', 'van'],
	rail: false,
	air: false,
	water: false
};

export const profileOf = (code) => PROFILES[code] ?? ELSEWHERE_PROFILE;

export function hashOf(text) {
	let hash = 2166136261;
	for (const char of text) {
		hash ^= char.codePointAt(0);
		hash = Math.imul(hash, 16777619);
	}
	return hash >>> 0;
}

export function seeded(seed) {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function districtsOf(homes) {
	const counts = new Map();
	for (const home of homes) {
		const code = home.market in PROFILES ? home.market : ELSEWHERE;
		counts.set(code, (counts.get(code) ?? 0) + 1);
	}
	return [...counts.entries()]
		.map(([code, count]) => ({ code, count, ...profileOf(code) }))
		.sort((a, b) => b.count - a.count || a.tint - b.tint);
}

const pick = (random, list) => list[Math.floor(random() * list.length)];

function vehiclesOf(districts, random, total) {
	const sources = districts.length ? districts : [{ ...ELSEWHERE_PROFILE, count: 1 }];
	return Array.from({ length: total }, (_, i) => {
		const district = sources[i % sources.length];
		return {
			kind: pick(random, district.fleet),
			tint: district.tint,
			lane: i,
			seconds: 9 + Math.round(random() * 9),
			delay: -Math.round(random() * 14),
			reverse: i % 3 === 2
		};
	});
}

function yachtsOf(random, count) {
	return Array.from({ length: count }, () => ({
		size: 1 + Math.round(random() * 0.8 * 10) / 10,
		sail: random() < 0.35
	}));
}

function marinasOf(districts, random) {
	const waterfront = districts.filter((d) => d.water).reduce((sum, d) => sum + d.count, 0);
	if (waterfront < MARINA_UNLOCK) return [];
	const total = Math.min(MAX_MARINAS, Math.floor(waterfront / PROPERTIES_PER_MARINA));
	const tint = districts.find((d) => d.water).tint;
	return Array.from({ length: total }, () => ({
		tint,
		yachts: yachtsOf(random, 1 + Math.floor(random() * MAX_YACHTS))
	}));
}

const unlock = (id, label, unlocked, hint) => ({ id, label, unlocked, hint });

export function sceneryOf(homes) {
	const districts = districtsOf(homes);
	const count = homes.length;
	const random = seeded(
		hashOf(
			homes
				.map((h) => h.id)
				.sort()
				.join('|')
		)
	);
	const rail = districts.find((d) => d.rail);
	const air = districts.find((d) => d.air);
	const trained = Boolean(rail) && count >= TRAIN_UNLOCK;
	const flown = Boolean(air) && count >= PLANE_UNLOCK;
	const marinas = marinasOf(districts, random);
	const cactusHomes = districts.filter((d) => d.cactus).reduce((sum, d) => sum + d.count, 0);
	const fleetSize = Math.min(MAX_VEHICLES, BASE_VEHICLES + count);
	return {
		districts,
		tints: Object.fromEntries(districts.map((d) => [d.code, d.tint])),
		vehicles: vehiclesOf(districts, random, fleetSize),
		train: trained
			? {
					tint: rail.tint,
					cars: Math.min(MAX_TRAIN_CARS, 2 + Math.floor(count / PROPERTIES_PER_TRAIN_CAR))
				}
			: null,
		plane: flown ? { tint: air.tint } : null,
		marinas,
		cactusShare: count ? cactusHomes / count : 0,
		unlocks: [
			unlock('cars', 'Cars and trucks', true, ''),
			unlock(
				'train',
				'Train line',
				trained,
				`Own ${TRAIN_UNLOCK} properties with one in a rail city`
			),
			unlock('plane', 'Airport', flown, `Own ${PLANE_UNLOCK} properties with one in an air hub`),
			unlock(
				'marina',
				'Marina and yachts',
				marinas.length > 0,
				`Own ${MARINA_UNLOCK} properties by the water`
			)
		]
	};
}
