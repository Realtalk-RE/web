<script>
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import CompareRow from '#lib/components/MapComparison/CompareRow.svelte';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import SourceLine from '#lib/learn/markets/SourceLine.svelte';

	let { data } = $props();

	let broken = $state([]);
	const pictured = $derived(
		data.cities.every((city) => city.image && !broken.includes(city.image))
	);

	const TONES = ['var(--rt-ink)', 'var(--rt-blue)'];
	const title = $derived(data.cities.map((c) => c.name).join(' vs. '));
</script>

<section class="compare" aria-label={title}>
	<SectionHead {title} level={3} size="title" href={data.href} />
	<div class="compare__cities">
		{#each data.cities as city, i (city.name)}
			<a class="compare__city" href={city.href}>
				{#if pictured}<img
						src={city.image}
						alt=""
						onerror={() => (broken = [...broken, city.image])}
					/>{/if}
				<b style:--compare-tone={TONES[i]}>{city.place}</b>
				{#if pictured && city.credit}<span class="compare__credit">{city.credit}</span>{/if}
			</a>
		{/each}
	</div>
	<div>
		{#each data.rows as row (row.label)}<CompareRow {...row} />{/each}
	</div>
	{#if data.growth}
		<TrendChart
			title={data.growth.title}
			points={data.growth.points}
			min={data.growth.min}
			max={data.growth.max}
			tone={TONES[0]}
			versus={{ points: data.growth.versus, tone: TONES[1] }}
			legend={data.cities.map((city, i) => ({ label: city.name, tone: TONES[i] }))}
			xTicks={data.growth.xTicks}
			tips={data.growth.tips}
			label={data.growth.label}
		/>
	{/if}
	<SourceLine sources={data.sources} asOf={data.asOf} />
</section>

<style>
	.compare {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		min-width: 0;
	}
	.compare__cities {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-2);
	}
	.compare__city {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		min-width: 0;
		color: var(--rt-ink);
		text-decoration: none;
	}
	.compare__city img {
		display: block;
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: var(--rt-radius-card);
	}
	.compare__credit {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		overflow-wrap: anywhere;
	}
	.compare__city b {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.compare__city b::before {
		content: '';
		width: var(--rt-space-2);
		height: var(--rt-space-2);
		border-radius: var(--rt-radius-pill);
		background: var(--compare-tone);
	}
</style>
