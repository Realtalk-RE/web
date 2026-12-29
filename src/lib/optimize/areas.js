const found = new Map();

function areaOf(city) {
	if (!found.has(city))
		found.set(
			city,
			fetch(`/portfolio/optimize/area?city=${encodeURIComponent(city)}`)
				.then((res) => (res.ok ? res.json() : null))
				.catch(() => {
					found.delete(city);
					return null;
				})
		);
	return found.get(city);
}

export async function areasFor(houses) {
	const areas = await Promise.all(houses.map((house) => areaOf(house.city)));
	return Object.fromEntries(houses.map((house, i) => [house.id, areas[i]]));
}
