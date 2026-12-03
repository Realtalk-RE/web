<script>
	import Button from '../Button/Button.svelte';
	import Card from '../Card/Card.svelte';
	import Icon from '../Icon/Icon.svelte';
	import PortfolioCity from '../PortfolioCity/PortfolioCity.svelte';
	import { sceneryOf } from '../PortfolioCity/scenery.js';

	let {
		properties = [],
		summary = { title: '', detail: '' },
		source = '',
		title = 'My town',
		canAdd = true,
		plan = null,
		celebrate = 0,
		expanded = $bindable(false),
		dock,
		onadd,
		onopen,
		onclose
	} = $props();

	const uid = $props.id();
	const titleId = `rt-town-title-${uid}`;

	let dialog = $state();

	const scene = $derived(sceneryOf(properties));
	const nextUnlock = $derived(scene.unlocks.find((unlock) => !unlock.unlocked));

	$effect(() => {
		if (!dialog) return;
		if (expanded && !dialog.open) dialog.showModal();
		else if (!expanded && dialog.open) dialog.close();
	});

	function collapse() {
		if (!expanded) return;
		expanded = false;
		onclose?.();
	}

	function addFromWidget() {
		expanded = true;
		onadd?.();
	}

	function backdrop(event) {
		if (event.target === dialog) collapse();
	}
</script>

<Card padding="1rem">
	<section class="rt-town" aria-labelledby={titleId}>
		<header class="rt-town__head">
			<h2 class="rt-town__title" id={titleId}>{title}</h2>
			<Button variant="outline" size="compact" aria-label="Expand {title}" onclick={() => (expanded = true)}>
				<Icon name="fullscreen" size={18} />
				Expand
			</Button>
		</header>
		<PortfolioCity
			compact
			{properties}
			{summary}
			{source}
			{scene}
			{canAdd}
			onadd={onadd ? addFromWidget : undefined}
			{onopen}
		/>
		<ul class="rt-town__districts" aria-label="Districts">
			{#each scene.districts as district (district.code)}
				<li class="rt-town__district" style:--tint="var(--city-tint-{district.tint})">
					<span class="rt-town__swatch" aria-hidden="true"></span>
					{district.name}
					<span class="rt-town__count">{district.count}</span>
				</li>
			{/each}
		</ul>
		{#if nextUnlock}
			<p class="rt-town__next"><b>Next in your town:</b> {nextUnlock.label}. {nextUnlock.hint}.</p>
		{/if}
	</section>
</Card>

<dialog
	class="rt-town-dialog"
	bind:this={dialog}
	aria-labelledby="{titleId}-full"
	onclick={backdrop}
	oncancel={(event) => {
		event.preventDefault();
		collapse();
	}}
>
	{#if expanded}
		<div class="rt-town-dialog__body">
			<header class="rt-town__head">
				<h2 class="rt-town__title" id="{titleId}-full">{title}</h2>
				<Button variant="outline" size="compact" aria-label="Close {title}" onclick={collapse}>
					<Icon name="x" size={18} />
					Close
				</Button>
			</header>
			<PortfolioCity
				{properties}
				{summary}
				{source}
				{scene}
				{canAdd}
				{plan}
				{celebrate}
				{dock}
				{onadd}
				{onopen}
			/>
			<ul class="rt-town__unlocks" aria-label="What your town has unlocked">
				{#each scene.unlocks as unlock (unlock.id)}
					<li class="rt-town__unlock" class:is-locked={!unlock.unlocked}>
						<b>{unlock.label}</b>
						<span>{unlock.unlocked ? 'In your town' : unlock.hint}</span>
					</li>
				{/each}
			</ul>
		</div>
	{/if}
</dialog>

<style>
	.rt-town {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		min-width: 0;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
		--city-tint-0: var(--rt-blue);
		--city-tint-1: var(--rt-up);
		--city-tint-2: var(--rt-gold-2);
		--city-tint-3: var(--rt-error);
		--city-tint-4: var(--rt-blue-text);
		--city-tint-5: var(--rt-ink-2);
	}
	.rt-town__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}
	.rt-town__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-town :global(.rt-city) {
		margin-inline: 0;
	}
	.rt-town__districts {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.rt-town__district {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.25rem 0.75rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.rt-town__swatch {
		width: 0.75rem;
		height: 0.75rem;
		border-radius: 50%;
		background: var(--tint);
	}
	.rt-town__count {
		color: var(--rt-ink-2);
	}
	.rt-town__next {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-town__next b {
		color: var(--rt-ink);
	}

	.rt-town-dialog {
		width: min(72rem, calc(100vw - 2rem));
		max-width: none;
		max-height: calc(100dvh - 2rem);
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-squircle-40);
		background: var(--rt-paper);
		color: var(--rt-ink);
		box-shadow: var(--rt-shadow-lift);
		overflow: auto;
	}
	.rt-town-dialog::backdrop {
		background: color-mix(in srgb, var(--rt-ink) 45%, transparent);
	}
	.rt-town-dialog__body {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 1.25rem;
		font-family: var(--rt-font-family);
		--city-tint-0: var(--rt-blue);
		--city-tint-1: var(--rt-up);
		--city-tint-2: var(--rt-gold-2);
		--city-tint-3: var(--rt-error);
		--city-tint-4: var(--rt-blue-text);
		--city-tint-5: var(--rt-ink-2);
	}
	.rt-town-dialog :global(.rt-city) {
		margin-inline: 0;
	}
	.rt-town__unlocks {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
		gap: 0.75rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.rt-town__unlock {
		display: flex;
		flex-direction: column;
		padding: 0.75rem 1rem;
		border-radius: var(--rt-radius-squircle-24);
		background: var(--rt-wash);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-town__unlock b {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.rt-town__unlock.is-locked b {
		color: var(--rt-ink-2);
	}
</style>
