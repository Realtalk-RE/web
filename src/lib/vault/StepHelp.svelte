<script>
	import { onMount } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import { me } from '#lib/forums/me.svelte.js';
	import PersonRow from '#lib/people/PersonRow.svelte';
	import { loadRole } from '#lib/people/data.js';
	import { aboutPerson, nearFirst } from '#lib/people/people.js';

	const SHOWN = 3;

	let { helper, city = null, asks = [], active = false, onask, onfind } = $props();

	let people = $state([]);
	let loading = $state(true);

	const near = $derived(nearFirst(people, city, me.handle).near.slice(0, SHOWN));
	const day = (iso) =>
		new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

	onMount(async () => {
		if (active) people = await loadRole(helper.role).catch(() => []);
		loading = false;
	});
</script>

<section class="step-help" aria-label={helper.title}>
	<div class="step-help__top">
		<div class="step-help__words">
			<b>{helper.title}</b>
			<span>{helper.why}</span>
		</div>
		<div class="step-help__actions">
			<Button variant="outline" size="compact" shape="squircle" onclick={onfind}>
				<Icon name="people" size={16} />{near.length ? 'See all' : helper.title}
			</Button>
			{#if active}
				<Button variant="outline" size="compact" shape="squircle" onclick={() => onask(null)}
					>Ask everyone</Button
				>
			{/if}
		</div>
	</div>
	{#if active && loading}
		<SkeletonGroup label="Loading people" count={2}><PersonRow loading /></SkeletonGroup>
	{:else if active && near.length}
		<div>
			{#each near as person (person.handle)}
				<PersonRow {person} details={aboutPerson(person)}>
					{#snippet action()}
						<Button
							variant="tint"
							size="compact"
							aria-label="Ask {person.displayName || person.handle}"
							onclick={() => onask(person)}>Ask</Button
						>
					{/snippet}
				</PersonRow>
			{/each}
		</div>
	{/if}
	{#each asks as ask (ask.postId)}
		<a class="step-help__ask" href="/forums/{encodeURIComponent(ask.postId)}">
			You asked {ask.name || 'everyone'} on {day(ask.at)}. See the answers
			<Icon name="chevron-right" size={16} />
		</a>
	{/each}
</section>

<style>
	.step-help {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding-top: var(--rt-space-4);
		border-top: 1px solid var(--rt-line);
	}
	.step-help__top {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	.step-help__words {
		display: flex;
		flex-direction: column;
	}
	.step-help__words b {
		font-weight: var(--rt-weight-semibold);
	}
	.step-help__words span {
		color: var(--rt-ink-2);
	}
	.step-help__actions {
		--rt-body-size: var(--rt-paragraph-small-size);
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
	.step-help__ask {
		display: flex;
		align-items: center;
		gap: var(--rt-space-1);
		color: var(--rt-blue-text);
		font-weight: var(--rt-weight-semibold);
		text-decoration: none;
	}
	.step-help__ask:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>
