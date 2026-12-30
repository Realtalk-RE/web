<script>
	import { untrack } from 'svelte';
	import Seo from '#lib/Seo.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import FigureList from '#lib/components/FigureList/FigureList.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Select from '#lib/components/Select/Select.svelte';
	import Stat from '#lib/components/Stat/Stat.svelte';
	import EstimatorTabs from './EstimatorTabs.svelte';
	import { startValues } from './tools.js';
	import { placeOf } from './zipState.js';

	let { tool } = $props();

	let values = $state(untrack(() => startValues(tool)));
	let checked = $state(false);
	let looking = $state(false);
	let found = $state.raw(null);
	let note = $state('');

	const fields = $derived(tool.fields.filter((field) => !field.when || field.when(values)));
	const area = $derived(found?.area ?? null);
	const errorOf = (field) => field.check?.(values[field.key], area) ?? '';
	const ready = $derived(!fields.some((field) => errorOf(field)));
	const result = $derived(found && ready ? tool.estimate({ values, ...found }) : null);
	const kept = (list) => (list ?? []).filter(Boolean);

	async function look(event) {
		event.preventDefault();
		if (looking) return;
		checked = true;
		note = '';
		const { zip, state } = placeOf(values.place.trim());
		if (!zip || !state) {
			found = null;
			note = 'Add the 5-digit ZIP code so we can look it up.';
			return;
		}
		if (found?.zip === zip) return;
		found = null;
		looking = true;
		try {
			const loaded = await tool.load({ zip, state });
			if (loaded) found = { zip, state, area: loaded };
			else note = tool.missing(zip);
		} catch {
			note = 'We couldn’t look that up. Try again.';
		}
		looking = false;
		if (found && ready && !result) note = tool.missing?.(zip) ?? 'We can’t estimate this one yet.';
	}
</script>

<Seo title={tool.name} description={tool.about} />

<main class="estimator-page with-estimators">
	<EstimatorTabs active={tool.id} />
	<div class="estimator">
		<header class="estimator__head">
			<SectionHead title={tool.name} level={1} size="display" />
			<p>{tool.about}</p>
		</header>
		<form class="estimator__form" onsubmit={look} novalidate>
			{#each fields as field (field.key)}
				<div class="estimator__field" class:estimator__field--wide={field.wide}>
					{#if field.options}
						<Select label={field.label} options={field.options} bind:value={values[field.key]} />
					{:else}
						<Input
							label={field.money ? `${field.label}, $` : field.label}
							inputmode={field.wide ? undefined : 'numeric'}
							placeholder={field.placeholder?.(area) ?? ''}
							error={checked ? errorOf(field) : ''}
							bind:value={values[field.key]}
						/>
					{/if}
				</div>
			{/each}
			<Button type="submit" disabled={looking}>{looking ? 'Looking…' : tool.button}</Button>
		</form>
		{#if note}<p class="estimator__note" role="status">{note}</p>{/if}
		{#if result}
			<div class="estimator__result">
				<Card padding="1rem">
					<div class="estimator__card" role="status">
						<Stat label={result.label} value={result.value} unit={result.unit ?? ''} />
						<FigureList figures={kept(result.figures)} />
						{#each kept(result.notes) as line (line)}
							<p class="estimator__note">{line}</p>
						{/each}
						<p class="estimator__note">{kept(result.source).join(' · ')}</p>
					</div>
				</Card>
			</div>
			{#if result.actions.length}
				<div class="estimator__actions">
					{#each result.actions as action (action.href)}
						<Button variant="tint" href={action.href}>{action.label}</Button>
					{/each}
				</div>
			{/if}
		{/if}
	</div>
</main>

<style>
	.estimator-page {
		--rt-bleed: var(--rt-gutter);
		padding: var(--rt-space-6) var(--rt-gutter) var(--rt-space-8);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.estimator {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-6);
		max-width: 76rem;
		margin: var(--rt-space-6) auto 0;
	}
	@media (min-width: 1024px) {
		.estimator {
			margin-top: 0;
		}
	}
	.estimator__head p {
		margin: 0;
		max-width: var(--rt-width-read);
		color: var(--rt-ink-2);
	}
	.estimator__form,
	.estimator__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: var(--rt-space-3);
		max-width: var(--rt-width-read);
	}
	.estimator__field {
		flex: 1 1 9rem;
		min-width: 0;
	}
	.estimator__field--wide {
		flex-basis: 100%;
	}
	.estimator__result {
		max-width: var(--rt-width-read);
	}
	.estimator__card {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.estimator__note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
