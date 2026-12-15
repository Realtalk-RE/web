<script>
	import Button from '../Button/Button.svelte';
	import Card from '../Card/Card.svelte';
	import Icon from '../Icon/Icon.svelte';
	import Tag from '../Tag/Tag.svelte';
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
		world,
		footer,
		dock,
		onadd,
		onopen,
		onclose
	} = $props();

	const uid = $props.id();
	const titleId = `rt-town-title-${uid}`;

	let dialog = $state();

	const scene = $derived(sceneryOf(properties));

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

<Card padding="0.75rem" flat>
	<section class="rt-town" aria-labelledby={titleId}>
		<header class="rt-town__head">
			<h2 class="rt-town__title" id={titleId}>{title}</h2>
			<Button variant="outline" size="compact" aria-label="Expand {title}" onclick={() => (expanded = true)}>
				<Icon name="fullscreen" size={18} />
				Expand
			</Button>
		</header>
		{#if world}
			{#if !expanded}
				<div class="rt-town__world">{@render world(false)}</div>
			{/if}
			{@render footer?.(addFromWidget)}
		{:else}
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
					<li>
						<Tag kind="city" label={district.code} tone="var(--rt-ink-2)">
							<span class="rt-town__count">{district.count}</span>
						</Tag>
					</li>
				{/each}
			</ul>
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
			{#if world}
				<div class="rt-town__world rt-town__world--full">{@render world(true)}</div>
				{@render footer?.(addFromWidget)}
				{#if dock}
					<div class="rt-town__dock">{@render dock()}</div>
				{/if}
			{:else}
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
			{/if}
		</div>
	{/if}
</dialog>

<style>
	.rt-town {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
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
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		letter-spacing: var(--rt-body-tracking);
	}
	.rt-town :global(.rt-city) {
		margin-inline: 0;
	}
	.rt-town__world {
		position: relative;
		aspect-ratio: 4 / 3;
		min-height: 18rem;
		overflow: hidden;
		border-radius: var(--rt-radius-card);
	}
	.rt-town__world--full {
		flex: 1;
		aspect-ratio: auto;
		min-height: 60dvh;
	}
	.rt-town__dock {
		min-width: 0;
	}
	.rt-town__districts {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.rt-town__count {
		margin-left: 0.25rem;
		color: var(--rt-ink-2);
	}

	.rt-town-dialog {
		width: 100vw;
		max-width: none;
		height: 100dvh;
		max-height: none;
		margin: 0;
		padding: 0;
		border: 0;
		border-radius: 0;
		background: var(--rt-paper);
		color: var(--rt-ink);
		overflow: auto;
	}
	.rt-town-dialog::backdrop {
		background: color-mix(in srgb, var(--rt-ink) 45%, transparent);
	}
	:global([data-theme='dark']) .rt-town-dialog::backdrop {
		background: color-mix(in srgb, var(--rt-screen) 72%, transparent);
	}
	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .rt-town-dialog::backdrop {
			background: color-mix(in srgb, var(--rt-screen) 72%, transparent);
		}
	}
	.rt-town-dialog__body {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		min-height: 100%;
		padding: 1rem;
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

</style>
