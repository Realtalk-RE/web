<script>
	import { onMount, untrack } from 'svelte';
	import { useClerkContext } from 'svelte-clerk';
	import Button from '#lib/components/Button/Button.svelte';
	import ChoiceList from '#lib/components/ChoiceList/ChoiceList.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Select from '#lib/components/Select/Select.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import Slider from '#lib/components/Slider/Slider.svelte';
	import Stat from '#lib/components/Stat/Stat.svelte';
	import { lookupProperty } from '#lib/listings/data.js';
	import { userPlace } from '#lib/place.svelte.js';
	import CityField from './CityField.svelte';
	import RepairList from './RepairList.svelte';
	import SheetFrame from './SheetFrame.svelte';
	import {
		BEDROOMS,
		KINDS,
		NOTES,
		SIZE,
		STARTING_HOME,
		estimateFor,
		money,
		typeFor
	} from './estimate.js';
	import { homeName } from './homes.js';
	import { fetchArea, placeIn } from './places.js';
	import { STARTING_JOBS } from './repairs.js';

	let { type, homes = [], homeId = '', saveFailed = false, onback, onclose, onsave } = $props();

	const NEW_HOME = 'A new home';
	const LOOKUP_KINDS = [
		[/multi|duplex|triplex|apartment/i, 'multi'],
		[/condo/i, 'condo'],
		[/town/i, 'townhome'],
		[/single|house/i, 'house']
	];

	const ctx = useClerkContext();
	const signedIn = $derived(!!ctx.auth.userId);
	const kind = $derived(typeFor(type));

	let chosenId = $state(untrack(() => homeId));
	let home = $state({ ...STARTING_HOME });
	let address = $state('');
	let foundAddress = $state('');
	let lookup = $state.raw(null);
	let looking = $state(false);
	let addressNote = $state('');
	let area = $state.raw(null);
	let place = $state('');
	let loadingArea = $state(false);
	let cityNote = $state('');
	let jobs = $state.raw([]);

	const chosen = $derived(homes.find(({ id }) => id === chosenId));
	const homeChoices = $derived.by(() => {
		const seen = new Map();
		return homes.map((saved) => {
			const label = [homeName(saved), saved.city?.split(',')[0]].filter(Boolean).join(' · ');
			const count = (seen.get(label) ?? 0) + 1;
			seen.set(label, count);
			return { id: saved.id, label: count > 1 ? `${label} (${count})` : label };
		});
	});
	const currentLookup = $derived(address.trim() === foundAddress ? lookup : null);
	const known = $derived({
		rent: chosen?.estimates.rent?.amount,
		value: chosen?.estimates.value?.amount
	});
	const estimate = $derived(estimateFor(type, { area, home, known, jobs, lookup: currentLookup }));
	const usesHome = $derived(type !== 'repairs');
	const usesSize = $derived(type !== 'rent');
	const missing = $derived(
		type === 'repairs'
			? 'Add a job to see what it should cost.'
			: area
				? `We don’t have enough numbers for ${area.label} yet. Try a bigger city nearby.`
				: 'Add a city to see the number.'
	);

	async function goTo(next) {
		place = next;
		cityNote = '';
		if (!next) {
			area = null;
			return;
		}
		loadingArea = true;
		try {
			const found = await fetchArea(next);
			if (place !== next) return;
			area = found;
			if (!found) cityNote = `We don’t have numbers for ${next} yet. Try a bigger city nearby.`;
		} catch {
			if (place !== next) return;
			area = null;
			cityNote = 'We couldn’t load the numbers. Pick the city again.';
		}
		loadingArea = false;
	}

	function open(id) {
		chosenId = id;
		const saved = homes.find((candidate) => candidate.id === id);
		home = {
			kind: saved?.kind ?? STARTING_HOME.kind,
			beds: saved?.beds ?? STARTING_HOME.beds,
			sqft: saved?.sqft ?? STARTING_HOME.sqft,
			baths: saved?.baths ?? 0,
			image: saved?.image ?? ''
		};
		address = saved?.address ?? '';
		foundAddress = addressNote = '';
		lookup = null;
		jobs = saved?.estimates.repairs?.jobs ?? STARTING_JOBS;
		const near = userPlace.place;
		goTo(saved ? saved.place : near ? `${near.city}, ${near.region}` : '');
	}

	onMount(() => open(chosenId));

	async function useAddress(event) {
		event.preventDefault();
		const asked = address.trim();
		if (!asked || looking) return;
		const where = placeIn(asked);
		if (!where) {
			addressNote = 'Add the city and state, or the ZIP code.';
			return;
		}
		addressNote = '';
		looking = true;
		const [, found] = await Promise.all([
			goTo(where),
			signedIn ? lookupProperty(asked).catch(() => null) : null
		]);
		looking = false;
		if (address.trim() !== asked) return;
		foundAddress = asked;
		lookup = found;
		if (!found) {
			addressNote = signedIn
				? 'We couldn’t find this house’s details. Set them below.'
				: 'Using this area’s numbers. Sign in to fill in the house’s details.';
			return;
		}
		home = {
			kind: LOOKUP_KINDS.find(([words]) => words.test(found.propertyType))?.[1] ?? home.kind,
			beds: found.bedrooms || home.beds,
			baths: found.bathrooms || home.baths,
			sqft: found.squareFeet || home.sqft,
			image: found.imageUrl || home.image
		};
	}

	function save() {
		if (!estimate) return;
		onsave?.({
			homeId: chosenId,
			facts: { ...home, address: address.trim(), place, city: area?.label ?? '' },
			type,
			estimate: type === 'repairs' ? { ...estimate, jobs } : estimate
		});
	}
</script>

<SheetFrame title={kind.title} {onback} {onclose}>
	{#if homes.length && !homeId}
		<Select
			label="Which home?"
			options={[NEW_HOME, ...homeChoices.map(({ label }) => label)]}
			value={homeChoices.find(({ id }) => id === chosenId)?.label ?? NEW_HOME}
			onchange={(label) => open(homeChoices.find((choice) => choice.label === label)?.id ?? '')}
		/>
	{/if}
	<div class="estimate__group">
		<form class="estimate__address" onsubmit={useAddress}>
			<div class="estimate__box"><Input label="Enter an address" bind:value={address} /></div>
			{#if address.trim() && address.trim() !== foundAddress}
				<Button type="submit" size="compact" disabled={looking}
					>{looking ? 'Looking…' : 'Find'}</Button
				>
			{/if}
		</form>
		{#if addressNote}<p class="estimate__note" role="status">{addressNote}</p>{/if}
	</div>

	{#if type === 'repairs'}
		<RepairList bind:jobs sqft={home.sqft} />
	{:else}
		<div class="estimate__figure" aria-live="polite">
			{#if loadingArea && !area}
				<Skeleton width="60%" lines={2} />
			{:else if estimate}
				<Stat size="hero" value={money(estimate.amount)} unit={kind.unit} />
				<p class="estimate__note">
					{#if estimate.change}
						<strong class:estimate__up={estimate.change.amount >= 0}>
							{estimate.change.amount >= 0 ? 'Up' : 'Down'}
							{money(Math.abs(estimate.change.amount))} ({Math.abs(
								estimate.change.share * 100
							).toFixed(1)}%)
						</strong>
						in 2 years ·
					{/if}
					Likely {money(estimate.low)} to {money(estimate.high)}
				</p>
			{:else}
				<p class="estimate__missing">{missing}</p>
			{/if}
		</div>
	{/if}

	<div class="estimate__group">
		<CityField city={area?.label ?? ''} note={cityNote} onpick={goTo} />
	</div>
	{#if usesHome}
		<div class="estimate__group">
			<span class="estimate__label">Kind of home</span>
			<ChoiceList
				label="Kind of home"
				size="small"
				options={KINDS}
				selected={[home.kind]}
				onpick={(id) => (home.kind = id)}
			/>
		</div>
		<div class="estimate__group">
			<span class="estimate__label">Bedrooms</span>
			<ChoiceList
				label="Bedrooms"
				size="small"
				options={BEDROOMS}
				selected={[home.beds]}
				onpick={(id) => (home.beds = id)}
			/>
		</div>
	{/if}
	{#if usesSize}
		<div class="estimate__group">
			<span class="estimate__label">
				Size <strong>{home.sqft.toLocaleString('en-US')} sq ft</strong>
			</span>
			<Slider
				label="Size"
				min={SIZE.min}
				max={Math.max(SIZE.max, home.sqft)}
				step={SIZE.step}
				format={(sqft) => `${sqft.toLocaleString('en-US')} sq ft`}
				bind:value={home.sqft}
			/>
		</div>
	{/if}
	{#if estimate}
		<details class="estimate__how">
			<summary>See how we got this <Icon name="chevron-down" size={16} /></summary>
			<dl>
				{#each estimate.lines as line (line.label)}
					<div>
						<dt>{line.label}</dt>
						<dd>{money(line.amount)}</dd>
					</div>
				{/each}
			</dl>
			{#if estimate.change && area?.market}
				<p class="estimate__note">The 2-year change is Zillow’s for the {area.market} area.</p>
			{/if}
			{#if type === 'repairs'}
				<p class="estimate__note">
					{area?.labor
						? `Labor is ${area.labor.index}% of the national average in ${area.labor.name}.`
						: 'Labor uses the national average until you add a city.'}
				</p>
			{/if}
			<p class="estimate__note">{NOTES[type]}</p>
			{#if type === 'rent'}
				<Button variant="link" href="/estimators/rent">Use rentals you’ve found</Button>
			{:else if type === 'repairs'}
				<Button variant="link" href="/analyze/rehab">Price a full rehab</Button>
			{/if}
		</details>
	{/if}

	{#snippet footer()}
		<div class="estimate__foot">
			{#if saveFailed}
				<p class="estimate__note" role="alert">
					This browser won’t let us save. Free up space and try again.
				</p>
			{:else}
				<Stat
					size="title"
					label={kind.label}
					value={estimate ? money(estimate.amount) : '–'}
					unit={estimate ? kind.unit : ''}
				/>
			{/if}
			<Button size="compact" disabled={!estimate} onclick={save}>Save estimate</Button>
		</div>
	{/snippet}
</SheetFrame>

<style>
	.estimate__group,
	.estimate__figure {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.estimate__figure {
		gap: var(--rt-space-1);
	}
	.estimate__address,
	.estimate__foot {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.estimate__box {
		flex: 1;
		min-width: 0;
	}
	.estimate__foot {
		justify-content: space-between;
	}
	.estimate__label {
		display: flex;
		justify-content: space-between;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.estimate__label strong {
		color: var(--rt-ink);
	}
	.estimate__note,
	.estimate__missing {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.estimate__missing {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.estimate__note strong {
		color: var(--rt-error);
	}
	.estimate__note .estimate__up {
		color: var(--rt-up);
	}
	.estimate__how {
		border-top: 1px solid var(--rt-line);
	}
	.estimate__how summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 3rem;
		font-weight: 600;
		cursor: pointer;
		list-style: none;
	}
	.estimate__how summary::-webkit-details-marker {
		display: none;
	}
	.estimate__how summary:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.estimate__how dl {
		margin: 0 0 var(--rt-space-3);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.estimate__how dl div {
		display: flex;
		justify-content: space-between;
		gap: var(--rt-space-4);
		padding: var(--rt-space-2) 0;
	}
	.estimate__how dt {
		color: var(--rt-ink-2);
	}
	.estimate__how dd {
		margin: 0;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}
</style>
