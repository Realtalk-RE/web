<script>
	import WidgetSlot from './WidgetSlot.svelte';
	import { play } from '#lib/feedback/sound.js';

	let { step } = $props();

	let shown = $state(1);
	let value = $state({});
	const points = $derived(step.points ?? []);

	export function hasMore() {
		return shown < points.length;
	}

	export function check() {
		if (shown < points.length) {
			shown += 1;
			play('pick');
			return 'more';
		}
		return true;
	}
</script>

<div class="learn">
	{#if step.widget}<WidgetSlot widget={step.widget} bind:value />{/if}
	{#if step.body}<p class="learn__body">{step.body}</p>{/if}
	{#if points.length}
		<ol class="learn__points">
			{#each points.slice(0, shown) as p, i (p)}
				<li style:--i={i}>
					<span class="learn__dot" aria-hidden="true"></span>
					{#if typeof p === 'string'}
						<span>{p}</span>
					{:else if p.href.startsWith('http')}
						<a href={p.href} target="_blank" rel="noopener">{p.label}</a>
					{:else}
						<a href={p.href}>{p.label}</a>
					{/if}
				</li>
			{/each}
		</ol>
	{/if}
</div>

<style>
	.learn {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
	}
	.learn__body {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.learn__points {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.learn__points li {
		display: flex;
		gap: var(--rt-space-3);
		align-items: baseline;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.learn__points a {
		color: var(--rt-blue-text);
	}
	.learn__dot {
		flex: none;
		width: 0.5rem;
		height: 0.5rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-blue);
		translate: 0 -0.125rem;
	}
	@media (prefers-reduced-motion: no-preference) {
		.learn__points li {
			animation: enter var(--rt-motion-slow) var(--rt-motion-ease) backwards;
		}
	}
	@keyframes enter {
		from {
			opacity: 0;
			translate: 0 0.75rem;
		}
	}
</style>
