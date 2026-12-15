<script>
	import SegmentedControl from '../SegmentedControl/SegmentedControl.svelte';
	import Icon from '../Icon/Icon.svelte';

	let {
		title = 'Target area',
		place = '',
		radiusMiles = $bindable(0.5),
		radii = [0.25, 0.5, 1, 2, 5],
		stats = [],
		rows = [],
		rowsTitle = '',
		source = '',
		emptyText = 'Tap the map to place the target.',
		onclose
	} = $props();

	const walkMinutesPerMile = 20;
	const formatMiles = (miles) => `${miles} mi`;
	let options = $derived(radii.map((miles) => ({ id: String(miles), label: formatMiles(miles) })));
	let walk = $derived(Math.round(radiusMiles * walkMinutesPerMile));
</script>

<section class="rt-map-target" aria-label={title}>
	<header class="rt-map-target__head">
		<div>
			<p class="rt-map-target__title">{title}</p>
			{#if place}<p class="rt-map-target__place">{place}</p>{/if}
		</div>
		{#if onclose}
			<button type="button" class="rt-map-target__close" aria-label="Remove target" onclick={onclose}>
				<Icon name="x" size={20} />
			</button>
		{/if}
	</header>

	<div class="rt-map-target__radius">
		<SegmentedControl
			label="Target radius"
			{options}
			active={String(radiusMiles)}
			onchange={(id) => (radiusMiles = Number(id))}
			fit
		/>
		<p class="rt-map-target__walk">{walk} min walk to the edge</p>
	</div>

	{#if stats.length}
		<dl class="rt-map-target__stats">
			{#each stats as stat (stat.label)}
				<div class="rt-map-target__stat">
					<dt>{stat.label}</dt>
					<dd>{stat.value}</dd>
				</div>
			{/each}
		</dl>
	{:else}
		<p class="rt-map-target__empty">{emptyText}</p>
	{/if}

	{#if rows.length}
		<div class="rt-map-target__rows">
			{#if rowsTitle}<p class="rt-map-target__rows-title">{rowsTitle}</p>{/if}
			{#each rows as row (row.label)}
				<div class="rt-map-target__row">
					<p class="rt-map-target__row-line"><span>{row.label}</span><b>{row.value}</b></p>
					<span class="rt-map-target__bar">
						<span class="rt-map-target__fill" style:width="{Math.max(2, Math.min(100, row.percent ?? 0))}%"></span>
					</span>
				</div>
			{/each}
		</div>
	{/if}

	{#if source}<p class="rt-map-target__source">{source}</p>{/if}
</section>

<style>
	.rt-map-target {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		width: 100%;
		padding: var(--rt-space-4);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}

	.rt-map-target__head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}

	.rt-map-target__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}

	.rt-map-target__place,
	.rt-map-target__walk,
	.rt-map-target__source,
	.rt-map-target__rows-title,
	.rt-map-target__empty {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-map-target__close {
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink);
		cursor: pointer;
	}

	.rt-map-target__radius {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}

	.rt-map-target__stats {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-4);
		margin: 0;
	}

	.rt-map-target__stat {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}

	.rt-map-target__stat dt {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-map-target__stat dd {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}

	.rt-map-target__rows {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}

	.rt-map-target__row {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}

	.rt-map-target__row-line {
		display: flex;
		justify-content: space-between;
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}

	.rt-map-target__bar {
		display: block;
		height: var(--rt-space-1);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
	}

	.rt-map-target__fill {
		display: block;
		height: 100%;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
	}
</style>
