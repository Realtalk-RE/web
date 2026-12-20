<script>
	import { onMount } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { completeReminder, reminders, whenText } from './reminders.svelte.js';

	let {
		heading = 'Reminders',
		limit = 5,
		hideWhenEmpty = true,
		emptyNote = 'Set a reminder from a home on your Watchlist and it shows up here.',
		id = undefined
	} = $props();

	let mounted = $state(false);
	onMount(() => {
		mounted = true;
	});

	const dueIds = $derived(new Set(reminders.due.map((r) => r.id)));
	const shown = $derived(reminders.all.slice(0, limit));
	const more = $derived(reminders.all.length - shown.length);
</script>

{#if mounted && (shown.length || !hideWhenEmpty)}
	<section class="reminders" aria-label={heading} {id}>
		<header class="reminders__head">
			<span class="reminders__icon"><Icon name="bell" size={18} /></span>
			<h2>{heading}</h2>
			{#if reminders.due.length}
				<span class="reminders__count">{reminders.due.length} due</span>
			{/if}
		</header>
		{#if shown.length}
			<ul class="reminders__list">
				{#each shown as r (r.id)}
					<li class="reminders__item" class:reminders__item--due={dueIds.has(r.id)}>
						<a class="reminders__words" href={r.href || '/deals/watchlist'}>
							<b>{r.title}</b>
							<span
								>{dueIds.has(r.id) ? 'Due · ' : ''}{whenText(r.at)}{r.place
									? ` · ${r.place}`
									: ''}</span
							>
						</a>
						<Button variant="tint" size="compact" onclick={() => completeReminder(r.id)}
							><Icon name="check" size={16} /> Done</Button
						>
					</li>
				{/each}
			</ul>
			{#if more > 0}
				<a class="reminders__more" href="/me/profile#reminders">{more} more reminders</a>
			{/if}
		{:else}
			<p class="reminders__note">{emptyNote}</p>
		{/if}
	</section>
{/if}

<style>
	.reminders {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: color-mix(in oklch, var(--rt-blue) 6%, var(--rt-paper));
		box-shadow: inset 0 0 0 1px color-mix(in oklch, var(--rt-blue) 30%, var(--rt-line));
	}
	.reminders__head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.reminders__icon {
		display: inline-flex;
		color: var(--rt-blue);
	}
	.reminders h2 {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
	}
	.reminders__count {
		padding: 0 var(--rt-space-2);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-error);
		color: var(--rt-on-cta);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
	}
	.reminders__list {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.reminders__item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
		padding: var(--rt-space-2) 0;
		border-top: 1px solid var(--rt-line);
	}
	.reminders__item:first-child {
		border-top: 0;
	}
	.reminders__words {
		display: flex;
		flex-direction: column;
		min-width: 0;
		color: inherit;
		text-decoration: none;
	}
	.reminders__words b {
		font-weight: var(--rt-weight-semibold);
	}
	.reminders__words span,
	.reminders__note,
	.reminders__more {
		margin: 0;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.reminders__item--due .reminders__words span {
		color: var(--rt-error);
		font-weight: var(--rt-weight-semibold);
	}
	.reminders__more {
		color: var(--rt-blue);
	}
</style>
