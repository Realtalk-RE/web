const INTRO_SECONDS = 2.6;
const BOARD = 11;
const STUD = 13;
const STUD_SPACING = 54;
const LINE_HEIGHT_LIMIT = 26;
const NAIL_RADIUS = 1.6;
const PICTURE_MIN_HEIGHT = 80;

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const mix = (from, to, share) => from + (to - from) * share;
const easeOut = (share) => 1 - (1 - clamp(share)) ** 3;

const channels = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));

export function blend(first, second, share) {
	const other = channels(second);
	return `rgb(${channels(first)
		.map((value, i) => Math.round(mix(value, other[i], share)))
		.join(', ')})`;
}

export function lumberFrom(style) {
	const gold = (step) => style.getPropertyValue(`--rt-gold-${step}`).trim();
	return {
		boards: [0.3, 0.42, 0.36].map((share) => blend(gold(2), gold(4), share)),
		grain: blend(gold(4), gold(5), 0.2),
		nail: gold(5),
		handle: gold(4),
		steel: style.getPropertyValue('--rt-ink-2').trim()
	};
}

export function isPicture({ height }) {
	return height >= PICTURE_MIN_HEIGHT;
}

export function pieceProgress(seconds, index, count, picture) {
	const start = INTRO_SECONDS * (0.12 + (0.34 * index) / Math.max(1, count));
	return clamp((seconds - start) / (INTRO_SECONDS * (picture ? 0.54 : 0.2)));
}

function roundedRect(ctx, x, y, width, height, radius) {
	ctx.beginPath();
	ctx.roundRect(x, y, width, height, Math.min(radius, width / 2, height / 2));
}

function board(ctx, lumber, x, y, width, height, seed) {
	if (width <= 0 || height <= 0) return;
	ctx.fillStyle = lumber.boards[seed % lumber.boards.length];
	ctx.fillRect(x, y, width, height);
	ctx.strokeStyle = lumber.grain;
	ctx.lineWidth = 1;
	ctx.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);
	ctx.beginPath();
	if (height > width) {
		ctx.moveTo(x + width * 0.35, y + 4);
		ctx.bezierCurveTo(
			x + width * 0.6,
			y + height * 0.3,
			x + width * 0.2,
			y + height * 0.6,
			x + width * 0.45,
			y + height - 4
		);
	} else {
		ctx.moveTo(x + 5, y + height * 0.4);
		ctx.bezierCurveTo(
			x + width * 0.3,
			y + height * 0.7,
			x + width * 0.6,
			y + height * 0.2,
			x + width - 5,
			y + height * 0.55
		);
	}
	ctx.stroke();
}

function hammer(ctx, lumber, x, y, seconds) {
	ctx.save();
	ctx.translate(x + 34, y - 6);
	ctx.rotate(-Math.abs(Math.sin(seconds * 11)) * 0.75);
	ctx.fillStyle = lumber.handle;
	roundedRect(ctx, -24, -3, 44, 7, 3);
	ctx.fill();
	ctx.fillStyle = lumber.steel;
	roundedRect(ctx, -34, -10, 13, 24, 3);
	ctx.fill();
	ctx.restore();
}

function headline(ctx, lumber, piece, share, index, width) {
	const height = Math.min(piece.height, LINE_HEIGHT_LIMIT);
	const slide = (index % 2 ? 1 : -1) * (1 - easeOut(share)) * width;
	const x = piece.x + slide;
	const y = piece.y + (piece.height - height) / 2;
	board(ctx, lumber, x, y, piece.width, height, index);
	if (piece.width < 40) return;
	ctx.fillStyle = lumber.nail;
	for (const across of [8, piece.width - 8]) {
		for (const down of [0.3, 0.7]) {
			ctx.beginPath();
			ctx.arc(x + across, y + height * down, NAIL_RADIUS, 0, Math.PI * 2);
			ctx.fill();
		}
	}
}

function studWall(ctx, lumber, piece, share, seconds) {
	const { x, y, width, height } = piece;
	const bays = Math.max(6, Math.round(width / STUD_SPACING));
	const gap = (width - STUD) / bays;
	const sill = y + height - STUD;
	const left = Math.round(bays * 0.3);
	const right = Math.round(bays * 0.7);
	const windowTop = y + height * 0.26;
	const windowSill = y + height * 0.68;
	const slide = (1 - easeOut(share / 0.1)) * width;
	let nailing = null;

	board(ctx, lumber, x - slide, sill, width, STUD, 1);
	for (let i = 0; i <= bays; i += 1) {
		const raised = (share - 0.08 - (i * 0.62) / (bays + 1)) / 0.13;
		if (raised <= 0) continue;
		const at = x + i * gap;
		if (raised < 1) nailing = { x: at, y: sill };
		ctx.save();
		ctx.translate(at + STUD / 2, sill);
		ctx.rotate((1 - easeOut(raised)) * -1.25);
		if (i > left && i < right) {
			board(ctx, lumber, -STUD / 2, windowSill - sill, STUD, sill - windowSill, i);
			if (raised > 0.9) {
				board(ctx, lumber, -STUD / 2, y + STUD - sill, STUD, windowTop - y - STUD, i);
			}
		} else {
			board(ctx, lumber, -STUD / 2, y + STUD - sill, STUD, sill - y - STUD, i);
		}
		ctx.restore();
	}

	const closing = easeOut((share - 0.76) / 0.12);
	if (closing > 0) {
		const opening = x + left * gap + STUD;
		const span = (right - left) * gap - STUD;
		board(ctx, lumber, x, y - (1 - closing) * 60, width, STUD, 2);
		ctx.save();
		ctx.globalAlpha *= closing;
		board(ctx, lumber, opening, windowTop, span, STUD + 4, 0);
		board(ctx, lumber, opening, windowSill - STUD, span, STUD, 1);
		ctx.restore();
		if (share >= 0.88) {
			const walk = (Math.sin(seconds * 0.9 - Math.PI / 2) + 1) / 2;
			nailing = { x: x + walk * (width - STUD * 4), y: y + 4 };
		}
	}
	if (nailing) hammer(ctx, lumber, nailing.x, nailing.y, seconds);
}

function shell(ctx, lumber, { width, height, beams }, share, thin) {
	const thickness = mix(BOARD, 1, thin);
	const post = (x, delay, seed) => {
		const tall = height * easeOut(share * 1.8 - delay);
		board(ctx, lumber, x, height - tall, thickness, tall, seed);
	};
	post(0, 0, 0);
	post(width - thickness, 0.25, 1);
	const top = easeOut(share * 2 - 0.7);
	if (top > 0) board(ctx, lumber, 0, (top - 1) * 50, width, thickness, 2);
	beams.forEach((y, i) => {
		const placed = easeOut(share * 2 - 0.9 - i * 0.3);
		if (placed <= 0) return;
		const from = (i % 2 ? 1 : -1) * (1 - placed) * width;
		board(ctx, lumber, from, y - thickness, width, thickness, i + 1);
	});
}

export function drawFrame(ctx, lumber, layout, seconds, leaving = 0) {
	const { width, height, pieces } = layout;
	ctx.clearRect(0, 0, width, height);
	ctx.save();
	ctx.beginPath();
	ctx.rect(BOARD, 0, width - BOARD * 2, height);
	ctx.clip();
	ctx.globalAlpha = 1 - clamp(leaving * 1.6);
	pieces.forEach((piece, index) => {
		const picture = isPicture(piece);
		const share = pieceProgress(seconds, index, pieces.length, picture);
		if (share <= 0) return;
		if (picture) studWall(ctx, lumber, piece, share, seconds);
		else headline(ctx, lumber, piece, share, index, width);
	});
	ctx.restore();
	ctx.save();
	ctx.globalAlpha = 1 - clamp(leaving * 3 - 2);
	shell(ctx, lumber, layout, clamp(seconds / (INTRO_SECONDS * 0.3)), easeOut(leaving * 1.3));
	ctx.restore();
}
