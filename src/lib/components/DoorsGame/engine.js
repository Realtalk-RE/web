export const START_CASH = 1500;
export const RENT_DAY_BONUS = 200;
export const GOAL_GAIN = 1500;
export const BOARD_SIDE = 4;
export const BOARD_SIZE = BOARD_SIDE * 4 - 4;
export const MAX_DOORS = 4;
export const COMPLETE_SET_MULTIPLIER = 2;
export const LOG_LENGTH = 4;

const RENT_SHARE = 0.15;
const UPGRADE_SHARE = 0.5;
const REPAIRS_COST = 100;
const REFI_PAYOUT = 100;
const ROUNDING = 10;
const SET_SIZE = 2;

const CORNERS = { 0: 'start', 3: 'event', 6: 'repairs', 9: 'refi' };

const KINDS = [
	{ id: 'house', label: 'Single family', extra: 0, doors: 1 },
	{ id: 'duplex', label: 'Duplex', extra: 30, doors: 2 }
];

const BASE_PRICES = [120, 160, 200, 240];

const EVENTS = [
	{ text: 'A tenant paid a late fee', amount: 80 },
	{ text: 'Rents went up across town', amount: 150 },
	{ text: 'A pipe burst', amount: -90 },
	{ text: 'The roof needed work', amount: -120 },
	{ text: 'A property tax refund came in', amount: 60 }
];

const roundTo = (n) => Math.round(n / ROUNDING) * ROUNDING;
const dollars = (n) => `$${Math.abs(Math.round(n)).toLocaleString('en-US')}`;

export function buildBoard(markets) {
	const board = [];
	let propertyCount = 0;
	for (let index = 0; index < BOARD_SIZE; index += 1) {
		if (CORNERS[index]) {
			board.push({ index, type: CORNERS[index] });
		} else {
			const group = Math.floor(propertyCount / SET_SIZE);
			const kind = KINDS[propertyCount % SET_SIZE];
			const market = markets[group % markets.length];
			const price = BASE_PRICES[group % BASE_PRICES.length] + kind.extra;
			board.push({
				index,
				type: 'property',
				group,
				code: market.code,
				marketName: market.name,
				kind: kind.id,
				kindLabel: kind.label,
				price,
				baseRent: roundTo(price * RENT_SHARE)
			});
			propertyCount += 1;
		}
	}
	return board;
}

export function ownedFromDoors(board, doors) {
	const owned = {};
	const claimed = {};
	for (const door of doors) {
		claimed[door.market] = (claimed[door.market] ?? 0) + 1;
	}
	for (const [code, count] of Object.entries(claimed)) {
		board
			.filter((tile) => tile.type === 'property' && tile.code === code)
			.slice(0, count)
			.forEach((tile) => {
				owned[tile.index] = 1;
			});
	}
	return owned;
}

export function createGame(board, doors = []) {
	const game = {
		cash: START_CASH,
		position: 0,
		laps: 0,
		rolls: 0,
		owned: ownedFromDoors(board, doors),
		phase: 'roll',
		offer: null,
		dice: [1, 1],
		goal: 0,
		log: ['Roll the dice to start.']
	};
	return { ...game, goal: netWorth(board, game) + GOAL_GAIN };
}

export function ownsFullSet(board, owned, tile) {
	return board
		.filter((other) => other.type === 'property' && other.group === tile.group)
		.every((other) => owned[other.index]);
}

export function rentOf(board, owned, tile) {
	const doors = owned[tile.index] ?? 0;
	if (!doors) return 0;
	const multiplier = ownsFullSet(board, owned, tile) ? COMPLETE_SET_MULTIPLIER : 1;
	return tile.baseRent * doors * multiplier;
}

export function upgradeCost(tile) {
	return roundTo(tile.price * UPGRADE_SHARE);
}

export function totalRent(board, owned) {
	return board.reduce((sum, tile) => sum + rentOf(board, owned, tile), 0);
}

export function netWorth(board, game) {
	const assets = board.reduce((sum, tile) => {
		const doors = game.owned[tile.index] ?? 0;
		if (!doors) return sum;
		return sum + tile.price + (doors - 1) * upgradeCost(tile);
	}, 0);
	return game.cash + assets;
}

export function rollDice(random = Math.random) {
	return [1 + Math.floor(random() * 6), 1 + Math.floor(random() * 6)];
}

export function pathOf(from, steps) {
	return Array.from({ length: steps }, (_, i) => (from + i + 1) % BOARD_SIZE);
}

function pushLog(game, line) {
	return { ...game, log: [line, ...game.log].slice(0, LOG_LENGTH) };
}

function finish(board, game) {
	if (netWorth(board, game) >= game.goal) {
		return pushLog({ ...game, phase: 'won', offer: null }, 'You reached the goal.');
	}
	return game;
}

function arrive(board, game, tile, random) {
	if (tile.type === 'property') {
		const doors = game.owned[tile.index] ?? 0;
		if (!doors) {
			const place = `${tile.marketName} ${tile.kindLabel.toLowerCase()}`;
			if (game.cash < tile.price) {
				return pushLog(game, `${place} costs ${dollars(tile.price)}. You can’t afford it yet.`);
			}
			return pushLog(
				{ ...game, phase: 'decide', offer: { type: 'buy', tile: tile.index } },
				`${place} is for sale at ${dollars(tile.price)}.`
			);
		}
		const rent = rentOf(board, game.owned, tile);
		const collected = pushLog(
			{ ...game, cash: game.cash + rent },
			`Rent from ${tile.marketName}: +${dollars(rent)}.`
		);
		const cost = upgradeCost(tile);
		if (doors < MAX_DOORS && collected.cash >= cost) {
			return pushLog(
				{ ...collected, phase: 'decide', offer: { type: 'upgrade', tile: tile.index } },
				`Add a door to ${tile.marketName} for ${dollars(cost)}?`
			);
		}
		return collected;
	}
	if (tile.type === 'repairs') {
		const paid = Math.min(REPAIRS_COST, game.cash);
		return pushLog({ ...game, cash: game.cash - paid }, `Repairs: −${dollars(paid)}.`);
	}
	if (tile.type === 'refi') {
		return pushLog(
			{ ...game, cash: game.cash + REFI_PAYOUT },
			`Refinance: +${dollars(REFI_PAYOUT)}.`
		);
	}
	if (tile.type === 'event') {
		const event = EVENTS[Math.floor(random() * EVENTS.length)];
		const applied = event.amount < 0 ? -Math.min(-event.amount, game.cash) : event.amount;
		const sign = applied < 0 ? '−' : '+';
		return pushLog(
			{ ...game, cash: game.cash + applied },
			`${event.text}: ${sign}${dollars(applied)}.`
		);
	}
	return pushLog(game, 'Back at the start.');
}

export function play(board, game, dice, random = Math.random) {
	const steps = dice[0] + dice[1];
	const path = pathOf(game.position, steps);
	const passedStart = game.position + steps >= BOARD_SIZE;
	const destination = path[path.length - 1];
	let next = { ...game, dice, position: destination, rolls: game.rolls + 1 };
	if (passedStart) {
		const payday = RENT_DAY_BONUS + totalRent(board, game.owned);
		next = pushLog(
			{ ...next, cash: next.cash + payday, laps: next.laps + 1 },
			`Rent day: +${dollars(payday)}.`
		);
	}
	next = arrive(board, next, board[destination], random);
	return finish(board, next);
}

export function buy(board, game) {
	if (game.offer?.type !== 'buy') return game;
	const tile = board[game.offer.tile];
	const bought = pushLog(
		{
			...game,
			cash: game.cash - tile.price,
			owned: { ...game.owned, [tile.index]: 1 },
			phase: 'roll',
			offer: null
		},
		`You bought ${tile.marketName} ${tile.kindLabel.toLowerCase()}.`
	);
	return finish(board, bought);
}

export function upgrade(board, game) {
	if (game.offer?.type !== 'upgrade') return game;
	const tile = board[game.offer.tile];
	const doors = (game.owned[tile.index] ?? 1) + 1;
	const upgraded = pushLog(
		{
			...game,
			cash: game.cash - upgradeCost(tile),
			owned: { ...game.owned, [tile.index]: doors },
			phase: 'roll',
			offer: null
		},
		`${tile.marketName} now has ${doors} doors.`
	);
	return finish(board, upgraded);
}

export function pass(game) {
	return { ...game, phase: 'roll', offer: null };
}

export function cellOf(index) {
	const last = BOARD_SIDE - 1;
	if (index <= last) return { column: index, row: 0 };
	if (index <= last * 2) return { column: last, row: index - last };
	if (index <= last * 3) return { column: last * 3 - index, row: last };
	return { column: 0, row: last * 4 - index };
}
