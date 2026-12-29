import { addProperty as addToAccount, emptyDraft } from '#lib/portfolio/api.js';
import { addGuest, setPortfolioMode } from '#lib/portfolio/guest.js';
import { hasErrors, validateDraft } from '#lib/portfolio/validate.js';
import { detailsForDeal } from '#lib/doors/fromDeal.js';
import { ownerOf } from '#lib/doors/save.js';
import { keepDetails } from '#lib/doors/store.js';
import { doorDraftFrom, holdVaultDraft, setStage } from './deals.js';

export async function closeDeal(deal, userId) {
	setStage(deal.id, 'vault');
	const draft = { ...emptyDraft(), ...doorDraftFrom(deal) };
	if (hasErrors(validateDraft(draft))) {
		holdVaultDraft(draft);
		return;
	}
	try {
		const added = userId ? await addToAccount(draft) : addGuest(draft);
		if (added?.id) keepDetails(ownerOf(userId), added.id, detailsForDeal(added, deal));
		setPortfolioMode('mine');
	} catch {
		holdVaultDraft(draft);
	}
}
