import { error, redirect } from '@sveltejs/kit';
import { DEAL_STAGES } from '#lib/nav.js';

export function load({ params }) {
	if (params.stage === 'watch') redirect(307, '/deals/watchlist');
	const stage = DEAL_STAGES.find((s) => s.id === params.stage);
	if (!stage) error(404, 'There’s no deal stage by that name.');
	return { stage: stage.id, label: stage.label };
}
