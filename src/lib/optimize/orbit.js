const MOST_SHOWN = 9;
const SMALLEST = 0.46;
export const STAGE = { width: 340, height: 226 };
export const CARD = { width: 132, height: 150 };
const CENTER = { x: 170, y: 102 };
const REACH = { x: 106, y: 42 };

const wrap = (n, size) => ((n % size) + size) % size;

export function shortestTurn(from, to, count) {
	const ahead = wrap(to - from, count);
	return from + (ahead > count / 2 ? ahead - count : ahead);
}

export function placeOnRing(index, turn, count) {
	const slots = Math.min(count, MOST_SHOWN);
	const offset = wrap(index - turn + count / 2, count) - count / 2;
	const angle = ((90 + (offset * 360) / slots) * Math.PI) / 180;
	const across = Math.cos(angle);
	const near = Math.sin(angle);
	const scale = SMALLEST + (1 - SMALLEST) * Math.pow((near + 1) / 2, 1.75);
	const x = CENTER.x + REACH.x * across - CARD.width / 2;
	const y = CENTER.y + REACH.y * near - CARD.height / 2;
	return {
		transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${(across * 14).toFixed(2)}deg) scale(${scale.toFixed(3)})`,
		depth: Math.round(100 + near * 90),
		shown: Math.abs(offset) < slots / 2 || count <= MOST_SHOWN
	};
}
