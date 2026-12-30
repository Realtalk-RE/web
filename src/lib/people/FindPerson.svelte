<script>
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SheetHeader from '#lib/components/SheetHeader/SheetHeader.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import { me } from '#lib/forums/me.svelte.js';
	import PersonRow from './PersonRow.svelte';
	import PlacePicker from './PlacePicker.svelte';
	import { loadRole } from './data.js';
	import { aboutPerson, nearFirst, matchesWords, peopleHref } from './people.js';

	let { open = $bindable(false), helper, city = null, onask, oninvite } = $props();

	let query = $state('');
	let place = $state(null);
	let people = $state([]);
	let status = $state('loading');

	const groups = $derived(
		nearFirst(
			people.filter((person) => matchesWords(person, query)),
			place,
			me.handle
		)
	);
	const placeName = $derived(place?.label.split(',')[0] ?? '');

	async function load(role) {
		status = 'loading';
		try {
			const found = await loadRole(role);
			if (role !== helper?.role) return;
			people = found;
			status = 'ready';
		} catch {
			if (role === helper?.role) status = 'error';
		}
	}

	$effect(() => {
		if (!open || !helper) return;
		query = '';
		place = city;
		load(helper.role);
	});
</script>

{#snippet rows(list)}
	<div>
		{#each list as person (person.handle)}
			<PersonRow {person} details={aboutPerson(person)}>
				{#snippet action()}
					<Button
						variant="tint"
						size="compact"
						aria-label="Ask {person.displayName || person.handle}"
						onclick={() => onask?.(person)}>Ask</Button
					>
				{/snippet}
			</PersonRow>
		{/each}
	</div>
{/snippet}

<Sheet bind:open placement="center" label={helper?.title}>
	{#if helper}
		<div class="find-person">
			<SheetHeader title={helper.title} onclose={() => (open = false)} />
			<div class="find-person__filters">
				<Input kind="search" label="Search by name or what they do" bind:value={query} />
				<PlacePicker city={place} onpick={(chosen) => (place = chosen)} />
			</div>

			{#if status === 'loading'}
				<SkeletonGroup label="Loading people" count={4}><PersonRow loading /></SkeletonGroup>
			{:else if status === 'error'}
				<EmptyState icon="refresh" title="People didn’t load" note="Try again in a moment.">
					{#snippet action()}<Button onclick={() => load(helper.role)}>Try again</Button>{/snippet}
				</EmptyState>
			{:else}
				{#if place && groups.near.length}
					<h3 class="find-person__group">Near {placeName}</h3>
				{:else if place && groups.elsewhere.length}
					<p class="find-person__note">No {helper.label} near {placeName} yet.</p>
				{/if}
				{#if groups.near.length}{@render rows(groups.near)}{/if}
				{#if groups.elsewhere.length}
					<h3 class="find-person__group">In other places</h3>
					{@render rows(groups.elsewhere)}
				{/if}
				{#if !groups.near.length && !groups.elsewhere.length}
					<EmptyState
						icon="people"
						title={query.trim() ? 'No one matches yet' : `No ${helper.label} has joined yet`}
						note="Ask everyone instead. Any member can answer."
					/>
				{/if}
			{/if}

			<div class="find-person__foot">
				<Button size="compact" onclick={() => onask?.(null)}>Ask everyone</Button>
				<Button variant="outline" size="compact" onclick={() => oninvite?.()}
					>Invite one to your squad</Button
				>
				<Button
					variant="ghost"
					size="compact"
					href={peopleHref({ view: helper.role, city: place?.label })}>Open the People page</Button
				>
			</div>
		</div>
	{/if}
</Sheet>

<style>
	.find-person {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-5);
	}
	.find-person__filters,
	.find-person__foot {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.find-person__filters > :global(:first-child) {
		flex: 1 1 14rem;
	}
	.find-person__group,
	.find-person__note {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.find-person__group {
		font-weight: var(--rt-weight-semibold);
	}
	.find-person__note {
		color: var(--rt-ink-2);
	}
</style>
