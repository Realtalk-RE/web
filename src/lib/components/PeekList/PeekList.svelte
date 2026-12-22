<script>
	import { tick } from 'svelte';
	import Icon from '../Icon/Icon.svelte';

	const OPEN_DELAY_MS = 140;
	const CLOSE_DELAY_MS = 180;
	const GAP_PX = 12;
	const EDGE_PX = 8;

	let {
		title,
		items = [],
		empty = '',
		addLabel = '',
		addHref = '',
		onadd,
		closeLabel = '',
		onclose,
		footer
	} = $props();

	let card = $state();
	let peekId = $state('');
	let gliding = $state(false);
	let spot = $state({ x: 0, y: 0 });
	let openTimer = 0;
	let closeTimer = 0;

	const peeked = $derived(items.find((item) => item.id === peekId) ?? null);

	function place(row) {
		const box = row.getBoundingClientRect();
		const width = card?.offsetWidth ?? 0;
		const height = card?.offsetHeight ?? 0;
		const x = Math.max(EDGE_PX, box.left - width - GAP_PX);
		const y = Math.min(Math.max(EDGE_PX, box.top - GAP_PX * 2), innerHeight - height - EDGE_PX);
		spot = { x, y };
	}

	function show(item, row) {
		clearTimeout(closeTimer);
		clearTimeout(openTimer);
		const already = !!peekId;
		openTimer = setTimeout(
			async () => {
				gliding = already;
				peekId = item.id;
				if (!card.matches(':popover-open')) card.showPopover();
				await tick();
				place(row);
			},
			already ? 0 : OPEN_DELAY_MS
		);
	}

	function hide() {
		clearTimeout(openTimer);
		clearTimeout(closeTimer);
		closeTimer = setTimeout(() => {
			if (card?.matches(':popover-open')) card.hidePopover();
			peekId = '';
			gliding = false;
		}, CLOSE_DELAY_MS);
	}

	function stay() {
		clearTimeout(closeTimer);
	}

	function enter(event, item) {
		if (event.pointerType !== 'mouse') return;
		show(item, event.currentTarget);
	}

	$effect(() => () => {
		clearTimeout(openTimer);
		clearTimeout(closeTimer);
	});
</script>

<svelte:window
	onkeydown={(event) => {
		if (event.key === 'Escape' && peekId) hide();
	}}
	onscroll={() => peekId && hide()}
/>

<section class="rt-peek-list" aria-label={title}>
	<header class="rt-peek-list__head">
		<span class="rt-peek-list__label">
			<h2 class="rt-peek-list__title">{title}</h2>
			{#if items.length}<span class="rt-peek-list__count">{items.length}</span>{/if}
		</span>
		{#if addLabel}
			{#if addHref}
				<a class="rt-peek-list__tool" href={addHref} aria-label={addLabel} title={addLabel}>
					<Icon name="plus" size={14} />
				</a>
			{:else}
				<button
					type="button"
					class="rt-peek-list__tool"
					aria-label={addLabel}
					title={addLabel}
					onclick={() => onadd?.()}
				>
					<Icon name="plus" size={14} />
				</button>
			{/if}
		{/if}
		{#if closeLabel}
			<button
				type="button"
				class="rt-peek-list__tool"
				aria-label={closeLabel}
				title={closeLabel}
				onclick={() => onclose?.()}
			>
				<Icon name="text-right" size={14} />
			</button>
		{/if}
	</header>

	{#if items.length}
		<ul class="rt-peek-list__rows">
			{#each items as item (item.id)}
				<li>
					<a
						class="rt-peek-list__row"
						class:rt-peek-list__row--peeked={item.id === peekId}
						href={item.href}
						onpointerenter={(event) => enter(event, item)}
						onpointerleave={hide}
						onfocus={(event) => show(item, event.currentTarget)}
						onblur={hide}
					>
						<img class="rt-peek-list__thumb" src={item.image} alt="" loading="lazy" />
						<span class="rt-peek-list__name">{item.title}</span>
						{#if item.note}<span class="rt-peek-list__note">{item.note}</span>{/if}
					</a>
				</li>
			{/each}
		</ul>
	{:else if empty}
		<p class="rt-peek-list__empty">{empty}</p>
	{/if}

	{#if footer}<div class="rt-peek-list__foot">{@render footer()}</div>{/if}
</section>

<div
	bind:this={card}
	class="rt-peek-list__card"
	class:rt-peek-list__card--gliding={gliding}
	popover="manual"
	aria-hidden="true"
	style:translate="{spot.x}px {spot.y}px"
	onpointerenter={stay}
	onpointerleave={hide}
>
	{#if peeked}
		<div class="rt-peek-list__card-head">
			<img class="rt-peek-list__photo" src={peeked.image} alt="" />
			<div class="rt-peek-list__card-tools">
				{#each peeked.actions ?? [] as action (action.label)}
					{#if action.href}
						<a class="rt-peek-list__tool" href={action.href} title={action.label} tabindex="-1">
							<Icon name={action.icon} size={14} />
						</a>
					{:else}
						<button
							type="button"
							class="rt-peek-list__tool"
							title={action.label}
							tabindex="-1"
							onclick={() => action.onclick?.()}
						>
							<Icon name={action.icon} size={14} />
						</button>
					{/if}
				{/each}
			</div>
		</div>
		<p class="rt-peek-list__card-title">{peeked.title}</p>
		{#if peeked.sub}<a class="rt-peek-list__card-link" href={peeked.href} tabindex="-1"
				>{peeked.sub}</a
			>{/if}
		{#if peeked.facts?.length}
			<dl class="rt-peek-list__facts">
				{#each peeked.facts as fact (fact.label)}
					<div class="rt-peek-list__fact">
						<dt><Icon name={fact.icon} size={14} /><span>{fact.label}</span></dt>
						<dd>{fact.value}</dd>
					</div>
				{/each}
			</dl>
		{/if}
		{#if peeked.figure}
			<div class="rt-peek-list__figure">
				<span class="rt-peek-list__figure-label">{peeked.figure.label}</span>
				<span class="rt-peek-list__figure-value">{peeked.figure.value}</span>
				{#if peeked.figure.note}<span class="rt-peek-list__figure-note">{peeked.figure.note}</span
					>{/if}
			</div>
		{/if}
	{/if}
</div>

<style>
	.rt-peek-list {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}

	.rt-peek-list__head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		padding: 0 var(--rt-space-1) 0 var(--rt-space-2);
	}

	.rt-peek-list__title {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink-2);
	}

	.rt-peek-list__label {
		flex: 1;
		display: flex;
		align-items: baseline;
		gap: var(--rt-space-2);
		min-width: 0;
	}

	.rt-peek-list__count {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		font-variant-numeric: tabular-nums;
	}

	.rt-peek-list__tool {
		flex: none;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: var(--rt-space-5);
		height: var(--rt-space-5);
		padding: 0;
		border: 0;
		border-radius: calc(var(--rt-radius-squircle-24) / 3);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
		cursor: pointer;
	}

	@media (hover: hover) {
		.rt-peek-list__tool:hover {
			color: var(--rt-ink);
			background: var(--rt-line);
		}
	}

	.rt-peek-list__rows {
		display: flex;
		flex-direction: column;
		gap: 1px;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.rt-peek-list__row {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		height: 2.25rem;
		padding: 0 var(--rt-space-2);
		border-radius: calc(var(--rt-radius-squircle-24) / 2);
		corner-shape: var(--rt-corner-shape);
		color: var(--rt-ink);
		text-decoration: none;
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
	}

	.rt-peek-list__row--peeked {
		background: var(--rt-wash);
	}

	@media (hover: hover) {
		.rt-peek-list__row:hover {
			background: var(--rt-wash);
		}
	}

	.rt-peek-list__thumb {
		flex: none;
		width: 1.25rem;
		height: 1.25rem;
		border-radius: calc(var(--rt-radius-squircle-24) / 4);
		corner-shape: var(--rt-corner-shape);
		object-fit: cover;
		background: var(--rt-wash);
	}

	.rt-peek-list__name {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-weight: var(--rt-weight-semibold);
	}

	.rt-peek-list__note {
		flex: none;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-variant-numeric: tabular-nums;
	}

	.rt-peek-list__empty {
		margin: 0;
		padding: 0 var(--rt-space-2);
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}

	.rt-peek-list__foot {
		padding: 0 var(--rt-space-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}

	.rt-peek-list__card {
		position: fixed;
		inset: 0 auto auto 0;
		box-sizing: border-box;
		width: 18rem;
		margin: 0;
		padding: var(--rt-space-4);
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: color-mix(in srgb, var(--rt-paper) 72%, transparent);
		-webkit-backdrop-filter: blur(24px) saturate(180%);
		backdrop-filter: blur(24px) saturate(180%);
		box-shadow:
			inset 0 0 0 1px var(--rt-card-edge),
			var(--rt-shadow-lift);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		overflow: visible;
	}

	.rt-peek-list__card:popover-open {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}

	@media (prefers-reduced-motion: no-preference) {
		.rt-peek-list__card:popover-open {
			transform-origin: right center;
			animation: rt-peek-in var(--rt-motion) var(--rt-motion-ease-out);
		}

		.rt-peek-list__card--gliding {
			transition: translate var(--rt-motion) var(--rt-motion-ease-out);
		}
	}

	.rt-peek-list__card-head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--rt-space-2);
		margin-bottom: var(--rt-space-2);
	}

	.rt-peek-list__photo {
		width: var(--rt-space-7);
		height: var(--rt-space-7);
		border-radius: calc(var(--rt-radius-squircle-24) / 2);
		corner-shape: var(--rt-corner-shape);
		object-fit: cover;
		background: var(--rt-wash);
	}

	.rt-peek-list__card-tools {
		display: flex;
		gap: var(--rt-space-1);
	}

	.rt-peek-list__card-title {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
	}

	.rt-peek-list__card-link {
		align-self: flex-start;
		color: var(--rt-blue-text);
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	.rt-peek-list__facts {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		margin: var(--rt-space-3) 0 0;
	}

	.rt-peek-list__fact {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}

	.rt-peek-list__fact dt {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		color: var(--rt-ink-2);
	}

	.rt-peek-list__fact dd {
		margin: 0;
		font-weight: var(--rt-weight-semibold);
		font-variant-numeric: tabular-nums;
		text-align: end;
	}

	.rt-peek-list__figure {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: baseline;
		gap: 0 var(--rt-space-2);
		margin-top: var(--rt-space-3);
		padding-top: var(--rt-space-3);
		border-top: 1px dashed var(--rt-line);
	}

	.rt-peek-list__figure-label {
		color: var(--rt-ink-2);
	}

	.rt-peek-list__figure-value {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
		font-variant-numeric: tabular-nums;
	}

	.rt-peek-list__figure-note {
		grid-column: 1 / -1;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}

	.rt-peek-list__row:focus-visible,
	.rt-peek-list__tool:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}

	@keyframes rt-peek-in {
		from {
			opacity: 0;
			scale: 0.96;
		}
	}
</style>
