import { addProperty as addToAccount, emptyDraft } from '#lib/portfolio/api.js';
import { addGuest, setPortfolioMode } from '#lib/portfolio/guest.js';
import { hasErrors, validateDraft } from '#lib/portfolio/validate.js';
import { doorDraftFrom, holdVaultDraft, setStage } from './deals.js';

export async function closeDeal(deal, signedIn) {
	setStage(deal.id, 'vault');
	const draft = { ...emptyDraft(), ...doorDraftFrom(deal) };
	if (hasErrors(validateDraft(draft))) {
		holdVaultDraft(draft);
		return;
	}
	try {
		if (signedIn) await addToAccount(draft);
		else addGuest(draft);
		setPortfolioMode('mine');
	} catch {
		holdVaultDraft(draft);
	}
}
