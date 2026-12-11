<script>
	import { scale } from 'svelte/transition';
	import Knob from '../Knob.svelte';
	import Scene from '../Scene.svelte';
	import { money } from '../format.js';

	let { value = $bindable({}), locked = false, showVelocity = true } = $props();

	value.supply ??= 20;
	value.velocity ??= 1.5;

	const OUTPUT = 30;
	const level = $derived((value.supply * value.velocity) / OUTPUT);
	const basket = $derived(Math.round(100 * level));
	const coins = $derived(Math.round(value.supply / 2));

	$effect(() => {
		value.basket = basket;
	});
</script>

<Scene
	label="Dollars chasing the same basket of goods. More dollars, or dollars spent faster, raise the price."
	stats={[
		{ label: 'Dollars in the economy', value: `$${value.supply}T` },
		{ label: 'Times each is spent', value: `${value.velocity.toFixed(1)}× a year` },
		{ label: 'Basket of groceries', value: money(basket) }
	]}
>
	<svg viewBox="0 0 320 170">
		<g>
			{#each Array.from({ length: coins }, (_, i) => i) as i (i)}
				<g transition:scale={{ duration: 260, start: 0.3 }}>
					<ellipse
						cx={40 + (i % 4) * 22}
						cy={150 - Math.floor(i / 4) * 12}
						rx="10"
						ry="5"
						class="coin"
					/>
				</g>
			{/each}
		</g>
		<text x="73" y="20" text-anchor="middle" class="tag" font-size="11">Dollars</text>
		<g class="basket" style:scale={0.7 + level * 0.3}>
			<path d="M 200,90 L 290,90 L 280,150 L 210,150 Z" class="bag" />
			<circle cx="225" cy="84" r="10" class="food a" />
			<circle cx="245" cy="78" r="12" class="food b" />
			<circle cx="266" cy="84" r="10" class="food c" />
		</g>
		<g class="price" style:rotate="{(level - 1) * 12}deg">
			<rect x="214" y="22" width="64" height="26" rx="6" class="tagcard" />
			<text x="246" y="40" text-anchor="middle" class="pricetext" font-size="14"
				>{money(basket)}</text
			>
		</g>
	</svg>

	{#snippet controls()}
		{#if !locked}
			<Knob
				label="Money supply"
				bind:value={value.supply}
				min={10}
				max={40}
				format={(v) => `$${v} trillion`}
			/>
			{#if showVelocity}
				<Knob
					label="Velocity: times each dollar is spent a year"
					bind:value={value.velocity}
					min={0.8}
					max={2.4}
					step={0.1}
					format={(v) => `${v.toFixed(1)}×`}
				/>
			{/if}
		{/if}
	{/snippet}
</Scene>

<style>
	.coin {
		fill: var(--rt-gold-3);
		stroke: var(--rt-gold-5);
		stroke-width: 1.5;
	}
	.basket {
		transform-box: fill-box;
		transform-origin: bottom;
		transition: scale var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.bag {
		fill: var(--rt-ink-2);
	}
	.food.a {
		fill: var(--rt-up);
	}
	.food.b {
		fill: var(--rt-gold-2);
	}
	.food.c {
		fill: var(--rt-blue);
	}
	.price {
		transform-box: fill-box;
		transform-origin: top center;
		transition: rotate var(--rt-motion-slow) var(--rt-motion-ease);
	}
	.tagcard {
		fill: var(--rt-paper);
		stroke: var(--rt-line);
		stroke-width: 2;
	}
	.pricetext {
		fill: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-weight: 700;
	}
	.tag {
		fill: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-weight: 600;
	}
	@media (prefers-reduced-motion: reduce) {
		.basket,
		.price {
			transition: none;
		}
	}
</style>
