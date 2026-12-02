<script>
	import { tick } from 'svelte';
	import Button from '../Button/Button.svelte';
	import { burst } from '../Confetti/Confetti.svelte';
	import { buildingOf, layoutCity, lotCentre, lotPad } from './city.js';

	let {
		properties = [],
		summary = { title: '', detail: '' },
		source = '',
		loading = false,
		canAdd = true,
		openLabel = 'Open',
		addLabel = 'Add property',
		plan = null,
		celebrate = 0,
		dock,
		onadd,
		onopen
	} = $props();

	let stage = $state();

	let selectedId = $state('');
	let hoveredId = $state('');

	const city = $derived(
		layoutCity(loading ? [] : properties, { addLot: !loading && canAdd && Boolean(onadd) })
	);
	const shownId = $derived(hoveredId || selectedId);
	const shown = $derived(loading ? null : (properties.find((p) => p.id === shownId) ?? null));
	const pad = lotPad();
	const padTop = pad[2].points;
	const [plusX, plusY] = lotCentre(3);
	const PLUS_ARM = 12;
	const planning = $derived(Boolean(plan) && Boolean(dock) && !loading);
	const planned = $derived(plan ? buildingOf(plan) : null);
	const planKey = $derived(plan ? `${plan.type}:${plan.units}` : '');

	let celebrated = celebrate;
	$effect(() => {
		const count = celebrate;
		if (count === celebrated) return;
		celebrated = count;
		tick().then(() => stage && burst(stage));
	});

	function toggle(id) {
		selectedId = selectedId === id ? '' : id;
	}

	function activate(event, run) {
		if (event.key !== 'Enter' && event.key !== ' ') return;
		event.preventDefault();
		run();
	}

	function describe(property) {
		return [property.title, property.sub, property.status, property.figure]
			.filter(Boolean)
			.join(', ');
	}
</script>

{#snippet faces(parts)}
	{#each parts as part, i (i)}
		<polygon
			class="rt-city__face rt-city__face--{part.side} is-{part.material}"
			points={part.points}
		/>
	{/each}
{/snippet}

<div
	class="rt-city"
	class:rt-city--loading={loading}
	class:rt-city--planning={planning}
	aria-busy={loading}
>
	<svg
		class="rt-city__stage"
		bind:this={stage}
		viewBox={city.viewBox.join(' ')}
		role="group"
		aria-label={loading ? 'Loading your doors' : 'Your properties as a city'}
	>
		{@render faces(city.slab)}
		{#each city.lanes as [from, to], i (i)}
			<line class="rt-city__lane" x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} />
		{/each}
		{#if !loading}
			<g
				class="rt-city__car"
				style:--from="{city.drive.from[0]}px, {city.drive.from[1]}px"
				style:--to="{city.drive.to[0]}px, {city.drive.to[1]}px"
				aria-hidden="true"
			>
				{@render faces(city.car)}
			</g>
		{/if}

		{#each city.lots as lot, index (lot.key)}
			<g transform="translate({lot.offset[0]} {lot.offset[1]})">
				{#if lot.kind === 'property'}
					<g
						class="rt-city__lot rt-city__lot--property"
						class:is-selected={shownId === lot.property.id}
						role="button"
						tabindex="0"
						aria-pressed={selectedId === lot.property.id}
						aria-label={describe(lot.property)}
						onclick={() => toggle(lot.property.id)}
						onkeydown={(e) => activate(e, () => toggle(lot.property.id))}
						onpointerenter={(e) => e.pointerType === 'mouse' && (hoveredId = lot.property.id)}
						onpointerleave={() => (hoveredId = '')}
					>
						{@render faces(pad)}
						<polygon class="rt-city__ring" points={padTop} />
						<g class="rt-city__build" style:--order={index}>
							{@render faces(lot.parts)}
							{#if lot.property.trend}
								{@const at = lotCentre(lot.height + 18)}
								<g transform="translate({at[0]} {at[1]})">
									<g class="rt-city__marker rt-city__marker--{lot.property.trend}">
										<circle r="9" />
										<path
											d={lot.property.trend === 'up'
												? 'M0 5V-4M-4 0 0-4 4 0'
												: 'M0-5V4M-4 0 0 4 4 0'}
										/>
									</g>
								</g>
							{/if}
						</g>
					</g>
				{:else if lot.kind === 'add'}
					<g
						class="rt-city__lot rt-city__lot--add"
						class:is-planning={planning}
						role="button"
						tabindex="0"
						aria-label={addLabel}
						onclick={() => onadd()}
						onkeydown={(e) => activate(e, onadd)}
					>
						{@render faces(pad)}
						<polygon class="rt-city__ring" points={padTop} />
						{#if planning && planned}
							{#key planKey}
								<g class="rt-city__build rt-city__build--plan" style:--order="0">
									{@render faces(planned.parts)}
								</g>
							{/key}
						{:else}
							<g class="rt-city__plus">
								<path
									d="M{plusX - PLUS_ARM} {plusY}h{PLUS_ARM * 2}M{plusX} {plusY - PLUS_ARM}v{PLUS_ARM *
										2}"
								/>
							</g>
						{/if}
					</g>
				{:else}
					<g class="rt-city__lot" aria-hidden="true">
						{@render faces(pad)}
						{#if !loading}{@render faces(lot.parts)}{/if}
					</g>
				{/if}
			</g>
		{/each}
	</svg>

	{#if planning}
		<div class="rt-city__dock">{@render dock()}</div>
	{:else}
	<div class="rt-city__readout" aria-live="polite">
		{#if loading}
			<span class="rt-city__words">
				<span class="rt-city__bar rt-city__bar--title"></span>
				<span class="rt-city__bar"></span>
				<span class="rt-city__bar rt-city__bar--short"></span>
			</span>
		{:else if shown}
			<span class="rt-city__words">
				<b>{shown.title}</b>
				<span>
					{[shown.status, shown.sub].filter(Boolean).join(' · ')}
					<span class="rt-city__figure" class:rt-city__figure--up={shown.trend === 'up'}>
						{shown.figure}
					</span>
				</span>
			</span>
			{#if onopen}
				<Button variant="outline" size="compact" onclick={() => onopen(shown.id)}
					>{openLabel}</Button
				>
			{/if}
		{:else}
			<span class="rt-city__words">
				<b>{summary.title}</b>
				{#if summary.detail}<span>{summary.detail}</span>{/if}
				{#if source}<span>{source}</span>{/if}
			</span>
		{/if}
	</div>
	{/if}
</div>

<style>
	.rt-city {
		--city-shade: var(--rt-ink);
		--city-wall: var(--rt-paper);
		--city-road: var(--rt-line);
		--city-pad: var(--rt-wash);
		--city-leaf: color-mix(in srgb, var(--rt-ink-2) 38%, var(--rt-paper));
		--city-roofoff: color-mix(in srgb, var(--rt-ink-2) 60%, var(--rt-paper));
		--city-glass: color-mix(in srgb, var(--rt-blue) 45%, var(--rt-paper));
		--city-glassoff: color-mix(in srgb, var(--rt-ink-2) 45%, var(--rt-paper));
		--city-stroke: color-mix(in srgb, var(--rt-ink) 16%, transparent);
		display: flex;
		flex-direction: column;
		margin-inline: calc(-1 * var(--rt-container-inset, 0rem));
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	:global([data-theme='dark']) .rt-city {
		--city-shade: var(--rt-screen);
		--city-wall: color-mix(in srgb, var(--rt-ink) 38%, var(--rt-paper));
		--city-road: var(--rt-wash);
		--city-pad: var(--rt-line);
		--city-leaf: color-mix(in srgb, var(--rt-ink-2) 42%, var(--rt-paper));
		--city-roofoff: color-mix(in srgb, var(--rt-ink-2) 34%, var(--rt-paper));
		--city-glass: var(--rt-gold-2);
		--city-glassoff: var(--rt-screen);
		--city-stroke: color-mix(in srgb, var(--rt-screen) 55%, transparent);
	}
	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .rt-city {
			--city-shade: var(--rt-screen);
			--city-wall: color-mix(in srgb, var(--rt-ink) 38%, var(--rt-paper));
			--city-road: var(--rt-wash);
			--city-pad: var(--rt-line);
			--city-leaf: color-mix(in srgb, var(--rt-ink-2) 42%, var(--rt-paper));
			--city-roofoff: color-mix(in srgb, var(--rt-ink-2) 34%, var(--rt-paper));
			--city-glass: var(--rt-gold-2);
			--city-glassoff: var(--rt-screen);
			--city-stroke: color-mix(in srgb, var(--rt-screen) 55%, transparent);
		}
	}

	.rt-city__dock {
		padding: 1rem var(--rt-container-inset, 1.25rem);
		box-sizing: border-box;
		min-width: 0;
	}
	@media (min-width: 64rem) {
		.rt-city--planning {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 28rem);
			align-items: start;
		}
		.rt-city--planning .rt-city__stage {
			max-height: none;
			position: sticky;
			top: 9rem;
		}
	}

	.rt-city__stage {
		display: block;
		width: 100%;
		aspect-ratio: 4 / 3;
		background: var(--rt-screen-tint);
	}
	@media (min-width: 48rem) {
		.rt-city__stage {
			aspect-ratio: 16 / 9;
			max-height: 28rem;
		}
	}

	.rt-city__face {
		--city-face: var(--city-wall);
		fill: var(--city-face);
		stroke: var(--city-stroke);
		stroke-width: 0.6;
		stroke-linejoin: round;
		vector-effect: non-scaling-stroke;
	}
	.rt-city__face--left {
		fill: color-mix(in srgb, var(--city-face) 90%, var(--city-shade));
	}
	.rt-city__face--right {
		fill: color-mix(in srgb, var(--city-face) 78%, var(--city-shade));
	}
	.is-road {
		--city-face: var(--city-road);
	}
	.is-pad {
		--city-face: var(--city-pad);
	}
	.is-roof,
	.is-car {
		--city-face: var(--rt-blue);
	}
	.is-roofoff {
		--city-face: var(--city-roofoff);
	}
	.is-glass {
		--city-face: var(--city-glass);
	}
	.is-glassoff {
		--city-face: var(--city-glassoff);
	}
	.is-door,
	.is-trunk {
		--city-face: var(--rt-ink-2);
	}
	.is-leaf {
		--city-face: var(--city-leaf);
	}
	.is-water {
		--city-face: color-mix(in srgb, var(--rt-blue) 28%, var(--rt-paper));
	}
	.is-soil,
	.is-crate {
		--city-face: color-mix(in srgb, var(--rt-ink-2) 24%, var(--city-wall));
	}
	.rt-city__face.is-shadow {
		fill: color-mix(in srgb, var(--city-shade) 14%, transparent);
		stroke: none;
	}
	.rt-city__lane {
		stroke: var(--rt-paper);
		stroke-width: 1.4;
		stroke-dasharray: 6 7;
	}

	.rt-city__lot--property,
	.rt-city__lot--add {
		cursor: pointer;
		outline: none;
		-webkit-tap-highlight-color: transparent;
	}
	.rt-city__ring {
		fill: none;
		stroke: transparent;
		stroke-width: 2;
		vector-effect: non-scaling-stroke;
		pointer-events: none;
	}
	.is-selected .rt-city__ring {
		stroke: var(--rt-blue);
	}
	.rt-city__lot:focus-visible .rt-city__ring {
		stroke: var(--rt-blue);
		stroke-width: 3;
	}
	.rt-city__lot--add .rt-city__ring {
		stroke: var(--rt-blue);
		stroke-dasharray: 5 4;
	}
	.rt-city__lot--add.is-planning .rt-city__ring {
		stroke-width: 3;
	}
	.rt-city__build--plan {
		opacity: 0.92;
	}
	.rt-city__plus {
		stroke: var(--rt-blue);
		stroke-width: 4;
		stroke-linecap: round;
	}
	.rt-city__marker circle {
		fill: var(--rt-paper);
		stroke: var(--rt-ink);
		stroke-width: 1.5;
	}
	.rt-city__marker path {
		fill: none;
		stroke: var(--rt-ink);
		stroke-width: 2.2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.rt-city__marker--up circle {
		fill: var(--rt-up);
		stroke: var(--rt-up);
	}
	.rt-city__marker--up path {
		stroke: var(--rt-paper);
	}
	.rt-city__car {
		transform: translate(var(--from));
		pointer-events: none;
	}

	.rt-city__readout {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		min-height: 5.75rem;
		padding: 0.75rem var(--rt-container-inset, 1.25rem);
		box-sizing: border-box;
	}
	.rt-city__words {
		display: flex;
		flex-direction: column;
		flex: 1;
		min-width: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		overflow-wrap: anywhere;
	}
	.rt-city__words b {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.rt-city__figure {
		display: block;
		font-weight: 600;
		color: var(--rt-ink);
	}
	.rt-city__figure--up {
		color: var(--rt-up);
	}
	.rt-city__bar {
		width: min(16rem, 70%);
		height: var(--rt-meta-size);
		margin-block: calc((var(--rt-meta-line) - var(--rt-meta-size)) / 2);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
	}
	.rt-city__bar--short {
		width: min(11rem, 50%);
	}
	.rt-city__bar--title {
		width: min(10rem, 45%);
		height: var(--rt-body-size);
		margin-block: calc((var(--rt-body-line) - var(--rt-body-size)) / 2);
	}

	@media (prefers-reduced-motion: no-preference) {
		.rt-city__build {
			animation: rt-city-rise 0.6s var(--rt-motion-ease) both;
			animation-delay: calc(var(--order) * 45ms);
		}
		.rt-city__lot--property {
			transition: transform 0.2s var(--rt-motion-ease);
		}
		.rt-city__lot--property.is-selected {
			transform: translateY(-5px);
		}
		.rt-city__marker {
			animation: rt-city-bob 2.4s ease-in-out infinite;
		}
		.rt-city__car {
			animation: rt-city-drive 9s linear infinite;
		}
		.rt-city--loading .rt-city__lot,
		.rt-city--loading .rt-city__bar {
			animation: rt-city-pulse 1.4s var(--rt-motion-ease) infinite;
		}
	}
	@keyframes rt-city-rise {
		from {
			transform: translateY(-18px);
		}
	}
	@keyframes rt-city-bob {
		50% {
			transform: translateY(-4px);
		}
	}
	@keyframes rt-city-drive {
		from {
			transform: translate(var(--from));
			opacity: 0;
		}
		8%,
		92% {
			opacity: 1;
		}
		to {
			transform: translate(var(--to));
			opacity: 0;
		}
	}
	@keyframes rt-city-pulse {
		50% {
			opacity: 0.5;
		}
	}
</style>
