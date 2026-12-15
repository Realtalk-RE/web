<script>
	import Icon from '../Icon/Icon.svelte';
	import { STAGE_MARKS } from './stages.js';

	let { stage, size = 16 } = $props();

	const mark = $derived(STAGE_MARKS[stage] ?? STAGE_MARKS.watch);
</script>

<span class="rt-stage-mark" style:color={mark.ink}><Icon name={mark.icon} {size} /></span>

<style>
	.rt-stage-mark {
		display: inline-flex;
		flex: none;
	}
</style>
