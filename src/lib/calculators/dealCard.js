import QRCode from 'qrcode';
import { formatValue } from '#lib/components/Calculator/calculators.js';
import { calculationFor, calculationHref } from './reviewDeal.js';

// A shareable image of a calculator result: 1080 × 1350 (a 4:5 social post). It shows the
// calculator, the headline number and up to three figures behind it, never a street address,
// and a QR code that opens the same calculator with the same numbers. Drawn in the browser
// from the design tokens, so it always matches the site.

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1350;
const PRIVATE_KEYS = ['address'];

function tokens() {
	const css = getComputedStyle(document.documentElement);
	const read = (name) => css.getPropertyValue(name).trim();
	return {
		blue: read('--rt-blue'),
		blueText: read('--rt-blue-text'),
		ink: read('--rt-ink'),
		ink2: read('--rt-ink-2'),
		paper: read('--rt-paper'),
		line: read('--rt-line'),
		up: read('--rt-up'),
		error: read('--rt-error'),
		font: read('--rt-font-family') || 'sans-serif'
	};
}

/** A CSS color as #rrggbb, which the QR library needs. */
function hex(ctx, color) {
	ctx.fillStyle = color;
	return ctx.fillStyle.startsWith('#') ? ctx.fillStyle : '#000000';
}

/** The calculator link the QR code opens: same calculator, same numbers, no address. */
export function cardLink(origin, calculator, values) {
	const safe = Object.fromEntries(
		Object.entries(values ?? {}).filter(([key]) => !PRIVATE_KEYS.includes(key))
	);
	return `${origin}${calculationHref(calculationFor(calculator, safe))}`;
}

function fitText(ctx, text, maxWidth, size, weight, font) {
	let s = size;
	do {
		ctx.font = `${weight} ${s}px ${font}`;
		if (ctx.measureText(text).width <= maxWidth) break;
		s -= 4;
	} while (s > 24);
	return s;
}

/** Draws the card and resolves to a PNG Blob. */
export async function drawDealCard({ calculator, values, summary, city = '', origin }) {
	const canvas = document.createElement('canvas');
	canvas.width = CARD_WIDTH;
	canvas.height = CARD_HEIGHT;
	const ctx = canvas.getContext('2d');
	const t = tokens();
	const pad = 88;

	ctx.fillStyle = t.paper;
	ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

	ctx.fillStyle = t.blue;
	ctx.fillRect(0, 0, CARD_WIDTH, 180);
	ctx.fillStyle = t.paper;
	ctx.font = `800 64px ${t.font}`;
	ctx.textBaseline = 'middle';
	ctx.fillText('realtalk', pad, 92);
	ctx.font = `500 30px ${t.font}`;
	ctx.textAlign = 'right';
	ctx.fillText('Real Talk Real Estate', CARD_WIDTH - pad, 96);
	ctx.textAlign = 'left';
	ctx.textBaseline = 'alphabetic';

	let y = 290;
	ctx.fillStyle = t.ink2;
	ctx.font = `600 36px ${t.font}`;
	ctx.fillText(`${calculator.name} calculator${city ? ` · ${city}` : ''}`, pad, y);

	y += 80;
	ctx.fillStyle = t.ink;
	ctx.font = `700 52px ${t.font}`;
	ctx.fillText(summary.label, pad, y);

	const headline = `${formatValue(summary.value, summary.format)}${summary.per ?? ''}`;
	const size = fitText(ctx, headline, CARD_WIDTH - pad * 2, 168, 800, t.font);
	y += size + 20;
	ctx.fillStyle = summary.up === false ? t.error : t.blueText;
	ctx.font = `800 ${size}px ${t.font}`;
	ctx.fillText(headline, pad, y);

	y += 70;
	const rows = (summary.rows ?? []).filter((r) => Number.isFinite(r.amount)).slice(0, 3);
	for (const row of rows) {
		y += 30;
		ctx.strokeStyle = t.line;
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.moveTo(pad, y);
		ctx.lineTo(CARD_WIDTH - pad, y);
		ctx.stroke();
		y += 66;
		ctx.fillStyle = t.ink2;
		ctx.font = `500 40px ${t.font}`;
		ctx.fillText(row.label, pad, y);
		ctx.fillStyle = t.ink;
		ctx.font = `700 40px ${t.font}`;
		ctx.textAlign = 'right';
		ctx.fillText(formatValue(row.amount, 'money'), CARD_WIDTH - pad, y);
		ctx.textAlign = 'left';
	}

	const qrSize = 240;
	const qrX = CARD_WIDTH - pad - qrSize;
	const qrY = CARD_HEIGHT - pad - qrSize;
	const link = cardLink(origin, calculator, values);
	const qr = document.createElement('canvas');
	await QRCode.toCanvas(qr, link, {
		width: qrSize,
		margin: 0,
		color: { dark: hex(ctx, t.ink), light: hex(ctx, t.paper) }
	});
	ctx.drawImage(qr, qrX, qrY, qrSize, qrSize);

	ctx.fillStyle = t.ink;
	ctx.font = `700 44px ${t.font}`;
	ctx.fillText('Run your own numbers', pad, qrY + 90);
	ctx.fillStyle = t.ink2;
	ctx.font = `500 34px ${t.font}`;
	ctx.fillText('Scan the code, or visit', pad, qrY + 150);
	ctx.fillStyle = t.blueText;
	ctx.font = `600 34px ${t.font}`;
	ctx.fillText('realtalkrealestate.com', pad, qrY + 198);

	return new Promise((resolve, reject) =>
		canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No image'))), 'image/png')
	);
}
