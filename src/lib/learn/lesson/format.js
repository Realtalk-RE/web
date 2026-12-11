export const money = (n) =>
	`${n < 0 ? '−' : ''}$${Math.abs(Math.round(n)).toLocaleString('en-US')}`;

export const percent = (n, digits = 1) => `${n.toFixed(digits)}%`;

export function monthlyPayment(principal, annualRate, years = 30) {
	const r = annualRate / 100 / 12;
	const n = years * 12;
	if (r === 0) return principal / n;
	return (principal * r) / (1 - (1 + r) ** -n);
}

export function seeded(seedText) {
	let h = 2166136261;
	for (const ch of seedText) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
	return () => {
		h = Math.imul(h ^ (h >>> 15), 2246822507);
		h = Math.imul(h ^ (h >>> 13), 3266489909);
		h ^= h >>> 16;
		return (h >>> 0) / 4294967296;
	};
}

export function shuffle(list, seedText) {
	const rand = seeded(seedText);
	const out = [...list];
	for (let i = out.length - 1; i > 0; i--) {
		const j = Math.floor(rand() * (i + 1));
		[out[i], out[j]] = [out[j], out[i]];
	}
	return out;
}
