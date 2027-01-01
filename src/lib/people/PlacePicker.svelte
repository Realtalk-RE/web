<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import { resolveCity, suggestCities } from '#lib/connect/cities.js';
	import { notify } from '#lib/toast/toast.svelte.js';
	import { cityFromBrowser } from '#lib/connect/data.js';

	let { city = null, inTitle = false, onpick } = $props();

	let open = $state(false);
	let query = $state('');
	let locating = $state(false);

	const suggested = $derived(suggestCities(query));
	const typed = $derived(query.trim().length > 1 ? resolveCity(query) : null);
	const offered = $derived(
		typed && !suggested.some(({ label }) => label === typed.label)
			? [...suggested, typed]
			: suggested
	);

	function pick(chosen) {
		query = '';
		open = false;
		onpick?.(chosen);
	}

	function submit(event) {
		event.preventDefault();
		if (offered.length) pick(offered[0]);
	}

	async function useMyLocation() {
		locating = true;
		try {
			const found = await cityFromBrowser();
			if (found) return pick(found);
			open = false;
			notify('We don’t cover a city near you yet. Search for one instead.', { icon: 'pin' });
		} catch {
			open = false;
			notify('We couldn’t find you. Search for your city instead.', { icon: 'pin', record: false });
		} finally {
			locating = false;
		}
	}
</script>

{#if inTitle}
	<span class="place-in-title">
		<Button
			variant="ghost-quiet"
			size="glyph"
			title="Change place"
			aria-label={city ? undefined : 'Change place'}
			aria-haspopup="dialog"
			onclick={() => (open = true)}
		>
			{city ? `near ${city.label.split(',')[0]}` : ''}
			<Icon name="chevron-down" size={20} weight="bold" />
		</Button>
	</span>
{:else}
	<Button
		variant="tertiary"
		aria-label="Place: {city?.label ?? 'Everywhere'}"
		aria-haspopup="dialog"
		onclick={() => (open = true)}
	>
		<Icon name="pin" size={20} />
		{city?.label ?? 'Everywhere'}
		<Icon name="chevron-right" size={16} />
	</Button>
{/if}

<Sheet bind:open label="Choose a place" placement="center">
	<form class="place-picker" onsubmit={submit}>
		<SectionHead title="Choose a place" />
		<Input
			kind="search"
			label="Search by city"
			placeholder="Search by city, like Denver"
			bind:value={query}
		/>
		<div role="group" aria-label="Places">
			{#if offered.length}
				{#each offered as option, i (option.label)}
					<ListRow
						title={option.label}
						divider={i < offered.length - 1}
						onclick={() => pick(option)}
					>
						{#snippet leading()}<Icon name="pin" size={20} />{/snippet}
					</ListRow>
				{/each}
			{:else}
				<ListRow title="Everywhere" onclick={() => pick(null)}>
					{#snippet leading()}<Icon name="map" size={20} />{/snippet}
				</ListRow>
				<ListRow
					title={locating ? 'Finding you…' : 'Near me'}
					divider={false}
					onclick={useMyLocation}
				>
					{#snippet leading()}<Icon name="navigation" size={20} />{/snippet}
				</ListRow>
			{/if}
		</div>
	</form>
</Sheet>

<style>
	.place-in-title :global(.rt-button) {
		max-width: 100%;
		height: auto;
		font: inherit;
		letter-spacing: inherit;
		text-align: left;
		white-space: normal;
	}
	.place-picker {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding: var(--rt-space-5);
	}
</style>
