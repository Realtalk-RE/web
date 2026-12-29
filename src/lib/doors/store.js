const STORAGE_KEY = 'rt-door-details';
export const GUEST = 'guest';
export const FULL_MESSAGE =
	'This device is out of space for photos and details. Remove a photo and try again.';

const blankShelf = () => ({ details: {}, sheets: [] });

function readAll() {
	try {
		const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
		return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
	} catch {
		return {};
	}
}

function writeAll(all) {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
		return true;
	} catch {
		return false;
	}
}

export function readShelf(owner) {
	const shelf = readAll()[owner];
	return {
		details: { ...(shelf?.details ?? {}) },
		sheets: Array.isArray(shelf?.sheets) ? shelf.sheets : []
	};
}

const changeShelf = (owner, change) =>
	writeAll({ ...readAll(), [owner]: change({ ...blankShelf(), ...readShelf(owner) }) });

export const keepDetails = (owner, id, details) =>
	changeShelf(owner, (shelf) => ({
		...shelf,
		details: { ...shelf.details, [id]: { ...details, savedAt: new Date().toISOString() } }
	}));

export const dropDetails = (owner, id) =>
	changeShelf(owner, (shelf) => ({
		...shelf,
		details: Object.fromEntries(Object.entries(shelf.details).filter(([key]) => key !== id))
	}));

export const keepSheets = (owner, sheets) => changeShelf(owner, (shelf) => ({ ...shelf, sheets }));

export function handOver(from, to, oldId, newId) {
	const all = readAll();
	const source = { ...blankShelf(), ...all[from] };
	const target = { ...blankShelf(), ...all[to] };
	const details = source.details[oldId];
	const mine = source.sheets.filter((sheet) =>
		Object.values(sheet.owners).some((owner) => owner.id === oldId)
	);
	if (!details && !mine.length) return true;
	const renamed = mine.map((sheet) => ({
		...sheet,
		owners: Object.fromEntries(
			Object.entries(sheet.owners).map(([row, owner]) => [
				row,
				owner.id === oldId ? { ...owner, id: newId } : owner
			])
		)
	}));
	const stillWaiting = (sheet) =>
		Object.values(sheet.owners).some((owner) => source.details[owner.id] && owner.id !== oldId);
	const arrived = new Map(renamed.map((sheet) => [sheet.name, sheet]));
	const waiting = renamed.filter(stillWaiting);
	const leftDetails = Object.fromEntries(
		Object.entries(source.details).filter(([id]) => id !== oldId)
	);
	return writeAll({
		...all,
		[from]: {
			details: leftDetails,
			sheets: [...source.sheets.filter((sheet) => !mine.includes(sheet)), ...waiting]
		},
		[to]: {
			details: details ? { ...target.details, [newId]: details } : target.details,
			sheets: [...target.sheets.filter((sheet) => !arrived.has(sheet.name)), ...arrived.values()]
		}
	});
}
