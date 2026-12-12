import { brief } from '#lib/brief/player.svelte.js';

export const calcFocus = $state({ active: false });

export function quietBrief(path) {
	return /^\/analyze(\/|$)/.test(path) && !brief.started && !brief.playing && !brief.loading;
}
