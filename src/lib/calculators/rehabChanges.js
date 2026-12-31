const YARD = ['fence', 'patio', 'lawn', 'rock'];
const VALID = /^([a-zA-Z]+):(off|\d{1,9})$/;

export function readChanges(text) {
	const found = {};
	for (const piece of String(text ?? '').split(',')) {
		const match = VALID.exec(piece);
		if (match) found[match[1]] = match[2] === 'off' ? 'off' : Number(match[2]);
	}
	return found;
}

export const writeChanges = (changes) =>
	Object.entries(changes)
		.map(([id, change]) => `${id}:${change}`)
		.join(',');

export function setChange(text, id, change) {
	const { [id]: _was, ...rest } = readChanges(text);
	return writeChanges(change === '' || change == null ? rest : { ...rest, [id]: change });
}

export const inSection = (section, partId) =>
	section === 'space'
		? partId.startsWith('space')
		: section === 'backyard'
			? YARD.includes(partId)
			: section === partId;

export const forgetSection = (text, section) =>
	writeChanges(
		Object.fromEntries(Object.entries(readChanges(text)).filter(([id]) => !inSection(section, id)))
	);

export function applyChange(part, change) {
	if (change === 'off') return { ...part, off: true, materials: 0, labor: 0, total: 0 };
	if (typeof change !== 'number' || !part.total) return part;
	const materials = (change * part.materials) / part.total;
	return {
		...part,
		yours: true,
		rough: true,
		fixed: true,
		materials,
		labor: change - materials,
		total: change
	};
}
