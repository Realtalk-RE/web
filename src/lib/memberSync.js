const hasAny = (answers) =>
	Boolean(answers.role || answers.strategies.length || answers.cities.length);

export function fromServer(body) {
	return {
		role: typeof body?.role === 'string' ? body.role : '',
		strategies: Array.isArray(body?.strategies) ? body.strategies : [],
		cities: Array.isArray(body?.market_ids) ? body.market_ids : []
	};
}

export function toServer(answers) {
	return {
		role: answers.role,
		strategies: answers.strategies,
		market_ids: answers.cities
	};
}

export function planSync(server, local) {
	if (hasAny(server)) return { adopt: server, push: false };
	return { adopt: null, push: hasAny(local) };
}
