<script>
	import Skeleton from '../Skeleton/Skeleton.svelte';
	import Icon from '../Icon/Icon.svelte';
	let { properties = [], addLabel = 'Add a property', addHref = '#', size = 72, loading = false, onadd } = $props();

	const LOADING_ROWS = 3;
	const SPARK_WIDTH = 64;
	const SPARK_HEIGHT = 28;
	const SPARK_PAD = 3;

	function sparkPath(points) {
		const lo = Math.min(...points);
		const hi = Math.max(...points);
		const coords = points.map((v, i) => [
			(i / (points.length - 1)) * SPARK_WIDTH,
			SPARK_PAD + (1 - (v - lo) / (hi - lo || 1)) * (SPARK_HEIGHT - SPARK_PAD * 2)
		]);
		let d = `M${coords[0][0].toFixed(1)} ${coords[0][1].toFixed(1)}`;
		for (let i = 0; i < coords.length - 1; i++) {
			const p0 = coords[i - 1] ?? coords[i];
			const p1 = coords[i];
			const p2 = coords[i + 1];
			const p3 = coords[i + 2] ?? p2;
			const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
			const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
			d += ` C${[...c1, ...c2, ...p2].map((z) => z.toFixed(1)).join(' ')}`;
		}
		return d;
	}
</script>

<div class="rt-portfolio" style:--rt-thumb="{size / 16}rem">
	{#if loading}
		{#each { length: LOADING_ROWS }, i (i)}
			<div class="rt-portfolio__row">
				<Skeleton kind="block" width="var(--rt-thumb)" height="var(--rt-thumb)" />
				<span class="rt-portfolio__words">
					<b><Skeleton width="60%" /></b>
					<small><Skeleton width="40%" /></small>
				</span>
				<span class="rt-portfolio__figures">
					<b><Skeleton width="5rem" /></b>
					<span class="rt-portfolio__detail"><Skeleton width="4rem" /></span>
				</span>
				<span class="rt-portfolio__arrow"><Icon name="arrow-right" size={20} /></span>
			</div>
		{/each}
	{/if}
	{#each properties as property (property.id ?? property.title)}
		<a class="rt-portfolio__row" href={property.href ?? '#'}>
			<span class="rt-portfolio__thumb"><img src={property.image} alt="" /></span>
			<span class="rt-portfolio__words">
				<b>{property.title}</b>
				<span>{property.city}</span>
			</span>
			{#if property.points}
				<svg
					class="rt-portfolio__spark"
					width="64"
					height="28"
					viewBox="0 0 64 28"
					preserveAspectRatio="none"
					role="img"
					aria-label="{property.title} value, past year"
				>
					<path d={sparkPath(property.points)} />
				</svg>
			{/if}
			{#if property.detail}
				<span class="rt-portfolio__figures">
					<b>{property.value}</b>
					<span class="rt-portfolio__detail" class:rt-portfolio__detail--up={property.tone === 'up'}>
						{property.detail}
					</span>
				</span>
			{:else if property.value}
				<b class="rt-portfolio__value" class:rt-portfolio__value--up={property.tone === 'up'}>
					{property.value}
				</b>
			{/if}
			<span class="rt-portfolio__arrow"><Icon name="arrow-right" size={20} /></span>
		</a>
	{/each}
	{#if addLabel}
		<a
			class="rt-portfolio__row rt-portfolio__row--add"
			href={addHref}
			onclick={(e) => onadd && (e.preventDefault(), onadd())}
		>
			<span class="rt-portfolio__add"><Icon name="plus" size={24} /></span>
			<span class="rt-portfolio__words"><b>{addLabel}</b></span>
		</a>
	{/if}
</div>

<style>
	.rt-portfolio {
		display: flex;
		flex-direction: column;
		margin-inline: calc(-1 * var(--rt-container-inset, 0rem));
		border-top: 1px solid var(--rt-line);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}

	.rt-portfolio__row {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		padding: var(--rt-space-4) var(--rt-container-inset, 0rem);
		border-bottom: 1px solid var(--rt-line);
		color: inherit;
		text-decoration: none;
	}
	.rt-portfolio__row--add {
		border-bottom: 0;
	}
	.rt-portfolio__row:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-portfolio__thumb {
		flex: none;
	}
	.rt-portfolio__thumb img {
		display: block;
		width: var(--rt-thumb);
		height: var(--rt-thumb);
		object-fit: cover;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.rt-portfolio__add {
		flex: none;
		width: 5rem;
		height: 5rem;
		border-radius: calc(var(--rt-radius-squircle-24) + 0.25rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.rt-portfolio__words {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
	}
	.rt-portfolio__words b {
		font-weight: 600;
	}
	.rt-portfolio__words small,
	.rt-portfolio__words > span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-portfolio__value {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
	}
	.rt-portfolio__value--up {
		color: var(--rt-up);
	}
	.rt-portfolio__spark {
		flex: none;
	}
	.rt-portfolio__spark path {
		fill: none;
		stroke: var(--rt-up);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.rt-portfolio__figures {
		display: flex;
		flex: none;
		flex-direction: column;
		align-items: flex-end;
		min-width: 5.75rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-variant-numeric: tabular-nums;
	}
	.rt-portfolio__figures b {
		font-weight: 600;
	}
	.rt-portfolio__detail {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		color: var(--rt-ink);
	}
	.rt-portfolio__detail--up {
		color: var(--rt-up);
	}
	.rt-portfolio__arrow {
		display: flex;
		color: var(--rt-ink-2);
	}
</style>
