import { error } from '@sveltejs/kit';
import { BOARD } from '#lib/vault/deals.js';

export function load({ params }) {
	const stage = BOARD.find((s) => s.id === params.stage);
	if (!stage) error(404, 'There’s no deal stage by that name.');
	return { stage: stage.id, label: stage.label };
}
