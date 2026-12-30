<script>
	import { noteKind } from './note.js';

	let { kind = 'broken' } = $props();

	const tips = $derived(noteKind(kind)?.tips ?? []);
</script>

<div class="note-tips">
	<p class="note-tips__title">How to help us fix it</p>
	<ul>
		{#each tips as tip (tip)}<li>{tip}</li>{/each}
	</ul>
</div>

<style>
	.note-tips {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.note-tips__title {
		margin: 0;
		font-weight: 600;
		color: var(--rt-ink);
	}
	.note-tips ul {
		margin: 0;
		padding-left: var(--rt-space-4);
	}
</style>
