import { markets } from '#lib/market/markets.js';
import { featureOn } from '#lib/features.js';
import { addProperty, editProperty, listPortfolio, removeProperty } from '#lib/portfolio/api.js';
import {
	addGuest,
	editGuest,
	listDemo,
	listGuest,
	moveGuestToAccount,
	removeGuest
} from '#lib/portfolio/guest.js';
import { hasErrors, validateDraft } from '#lib/portfolio/validate.js';
import { basicsFrom, detailsFrom, houseFromProperty } from './record.js';
import { demoDetails, demoTrack } from './demo.js';
import { dropTrack, keepToday, moveTrack } from './track.js';
import {
	FULL_MESSAGE,
	GUEST,
	dropDetails,
	handOver,
	keepDetails,
	keepSheets,
	readShelf
} from './store.js';
import { unlinkHouse } from './sheet.js';

export const ownerOf = (userId) => userId || GUEST;

export const savesDetailsToAccount = (userId) => !!userId && featureOn('doorDetails');

const samePlace = (property, draft) =>
	property.name === draft.name &&
	(property.address ?? '') === (draft.address ?? '') &&
	(property.city ?? '') === (draft.city ?? '');

async function addToAccount(basics, details) {
	const created = await addProperty(basics, details);
	if (created?.id) return created.id;
	const { properties } = await listPortfolio();
	return properties.findLast((property) => samePlace(property, basics))?.id ?? '';
}

export function moveDoorsToAccount(userId) {
	return moveGuestToAccount(async (draft) => {
		const details = readShelf(GUEST).details[draft.id] ?? null;
		const id = await addToAccount(draft, details);
		if (!id) return;
		handOver(GUEST, userId, draft.id, id);
		moveTrack(GUEST, userId, draft.id, id);
	});
}

export async function loadDoors({ demo, userId }) {
	if (demo) {
		const { properties } = listDemo();
		return {
			properties,
			houses: properties.map((p) => houseFromProperty(p, demoDetails(p.id))),
			sheets: [],
			days: demoTrack()
		};
	}
	if (userId) await moveDoorsToAccount(userId).catch(() => null);
	const { properties } = userId ? await listPortfolio() : listGuest();
	const shelf = readShelf(ownerOf(userId));
	const houses = properties.map((p) =>
		houseFromProperty(p, p.details ?? shelf.details[p.id] ?? null)
	);
	return {
		properties,
		houses,
		sheets: shelf.sheets,
		days: houses.length ? keepToday(ownerOf(userId), houses) : []
	};
}

export async function saveHouse(house, userId) {
	const basics = basicsFrom(house, markets);
	const errors = validateDraft(basics);
	if (hasErrors(errors)) throw new Error(Object.values(errors)[0]);
	const details = detailsFrom(house);
	let { id } = house;
	if (userId) {
		if (id) await editProperty(id, basics, details);
		else id = await addToAccount(basics, details);
	} else if (id) editGuest(id, basics);
	else id = addGuest(basics).id;
	const kept = !id || keepDetails(ownerOf(userId), id, details);
	return { house: { ...house, id }, warning: kept ? '' : FULL_MESSAGE };
}

export async function removeHouse(id, userId) {
	if (userId) await removeProperty(id);
	else removeGuest(id);
	const owner = ownerOf(userId);
	dropDetails(owner, id);
	dropTrack(owner, id);
	keepSheets(
		owner,
		readShelf(owner)
			.sheets.map((sheet) => unlinkHouse(sheet, id))
			.filter((sheet) => Object.keys(sheet.owners).length)
	);
}
