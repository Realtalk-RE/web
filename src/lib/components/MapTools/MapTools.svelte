<script>
	/**
	 * RealTalk MapTools — canvas artboard 07's "Map tools" column: what the map shows and
	 * what it's compared with, in one place. Two cards, one open at a time (`stage`), and a
	 * footer:
	 *   1. Metric — "What to map?": a 2-column grid of layer tiles (icon + label, Wash, the
	 *      chosen one ringed in Ink). Collapsed, it's a 64px pill: "Metric … {layer}".
	 *   2. Compare — a "Compare by {level}" menu, "This {noun}" beside a "Compare with"
	 *      picker, then the side-by-side rows (CompareRow layout="split") and their source
	 *      (rule 03). Collapsed, it's a pill: "Compare … {this} vs {other}".
	 *   3. Clear all · Save comparison.
	 * The SearchMap desktop variant shows it in its left column (its `tools` snippet) when
	 * the map's Compare button is pressed. Props only — it fetches nothing.
	 *
	 * layers: [{ id, label, icon }] — icon is an Icon name
	 * activeLayer: bindable id of the chosen layer
	 * stage: bindable 'metric' | 'compare' — which card is open
	 * levels: [{ id, label, icon, noun }] — what can be compared ("City", noun "city")
	 * level: bindable id of the chosen level (defaults to the first)
	 * thisName: the place or home being compared ("This {noun}")
	 * options: [{ id, name, note? }] — what it can be compared with, at this level
	 * otherId: bindable id of the chosen option, or null
	 * rows: [{ label, thisValue, otherValue, thisPercent, otherPercent }] (CompareRow's shape)
	 * source: the rows' source line
	 * emptyText: shown in place of the rows when there are none
	 * layersEmptyText: shown in place of the tiles when there are no layers
	 * onlayerchange(id), onlevelchange(id), onotherchange(id): fire after the bindable changes
	 * onclearall, onsave: the footer's buttons
	 * onclose: shows a × on the open card that leaves the tools (e.g. back to the homes list)
	 *
	 * Web only for now — no Swift / Kotlin siblings yet.
	 */
	import { tick } from 'svelte';
	import Icon from '../Icon/Icon.svelte';
	import Button from '../Button/Button.svelte';
	import CompareRow from '../MapComparison/CompareRow.svelte';

	let {
		layers = [],
		activeLayer = $bindable(null),
		stage = $bindable('metric'),
		levels = [],
		level = $bindable(levels[0]?.id ?? null),
		thisName = '',
		options = [],
		otherId = $bindable(null),
		rows = [],
		source = '',
		emptyText = 'No numbers to compare yet.',
		layersEmptyText = 'No map layers here yet.',
		onlayerchange,
		onlevelchange,
		onotherchange,
		onclearall,
		onsave,
		onclose
	} = $props();

	const uid = $props.id();

	let levelOpen = $state(false);
	let otherOpen = $state(false);
	let levelButton = $state();
	let otherButton = $state();
	let levelMenu = $state();
	let otherList = $state();

	let layer = $derived(layers.find((l) => l.id === activeLayer) ?? null);
	let current = $derived(levels.find((l) => l.id === level) ?? levels[0] ?? null);
	let other = $derived(options.find((o) => o.id === otherId) ?? null);
	let summary = $derived(other ? `${thisName} vs ${other.name}` : `${thisName || 'This'} vs —`);

	function closeMenus() {
		levelOpen = false;
		otherOpen = false;
	}

	/** Focus the chosen item (or the first) once a menu has opened. */
	async function focusIn(menu) {
		await tick();
		const items = [...(menu()?.querySelectorAll('button') ?? [])];
		const chosen = items.find(
			(b) => b.getAttribute('aria-checked') === 'true' || b.getAttribute('aria-selected') === 'true'
		);
		(chosen ?? items[0])?.focus();
	}

	function toggleLevel() {
		otherOpen = false;
		levelOpen = !levelOpen;
		if (levelOpen) focusIn(() => levelMenu);
	}
	function toggleOther() {
		levelOpen = false;
		otherOpen = !otherOpen;
		if (otherOpen) focusIn(() => otherList);
	}

	function pickLayer(id) {
		activeLayer = id;
		onlayerchange?.(id);
	}
	function pickLevel(id) {
		levelOpen = false;
		levelButton?.focus();
		if (id === level) return;
		level = id;
		onlevelchange?.(id);
	}
	function pickOther(id) {
		otherOpen = false;
		otherButton?.focus();
		if (id === otherId) return;
		otherId = id;
		onotherchange?.(id);
	}

	function openStage(next) {
		closeMenus();
		stage = next;
	}

	/** Arrow keys move through a menu's items; Escape closes it and returns to its button. */
	function menuKeys(event, trigger) {
		const items = [...event.currentTarget.querySelectorAll('button')];
		const at = items.indexOf(document.activeElement);
		if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
			event.preventDefault();
			const step = event.key === 'ArrowDown' ? 1 : -1;
			items[(at + step + items.length) % items.length]?.focus();
		} else if (event.key === 'Home' || event.key === 'End') {
			event.preventDefault();
			(event.key === 'Home' ? items[0] : items.at(-1))?.focus();
		} else if (event.key === 'Escape') {
			event.preventDefault();
			event.stopPropagation();
			closeMenus();
			trigger?.focus();
		} else if (event.key === 'Tab') {
			closeMenus();
		}
	}

	function onWindowKey(event) {
		if (event.key === 'Escape' && (levelOpen || otherOpen)) {
			const trigger = levelOpen ? levelButton : otherButton;
			closeMenus();
			trigger?.focus();
		}
	}
	function onWindowPointer(event) {
		if (!levelOpen && !otherOpen) return;
		const menu = levelOpen ? levelMenu : otherList;
		const trigger = levelOpen ? levelButton : otherButton;
		if (menu?.contains(event.target) || trigger?.contains(event.target)) return;
		closeMenus();
	}
</script>

<svelte:window onkeydown={onWindowKey} onpointerdown={onWindowPointer} />

{#snippet closeButton()}
	{#if onclose}
		<span class="rt-map-tools__close">
			<Button
				variant="ghost"
				shape="circle"
				size="compact"
				aria-label="Close map tools"
				onclick={onclose}
			>
				<Icon name="x" size={18} />
			</Button>
		</span>
	{/if}
{/snippet}

<aside class="rt-map-tools" aria-label="Map tools">
	{#if stage === 'metric'}
		<section class="rt-map-tools__card rt-map-tools__card--metric" aria-labelledby="{uid}-metric">
			<div class="rt-map-tools__head">
				<h2 class="rt-map-tools__title" id="{uid}-metric">What to map?</h2>
				{@render closeButton()}
			</div>
			{#if layers.length}
				<div class="rt-map-tools__tiles">
					{#each layers as l (l.id)}
						<button
							type="button"
							class="rt-map-tools__tile"
							aria-pressed={l.id === activeLayer}
							onclick={() => pickLayer(l.id)}
						>
							<Icon name={l.icon} size={22} />
							{l.label}
						</button>
					{/each}
				</div>
			{:else}
				<p class="rt-map-tools__empty">{layersEmptyText}</p>
			{/if}
		</section>
	{:else}
		<button
			type="button"
			class="rt-map-tools__pill"
			aria-expanded="false"
			onclick={() => openStage('metric')}
		>
			<span class="rt-map-tools__pill-name">Metric</span>
			<b>{layer?.label ?? 'None'}</b>
		</button>
	{/if}

	{#if stage === 'compare'}
		<section class="rt-map-tools__card rt-map-tools__card--compare" aria-labelledby="{uid}-compare">
			<div class="rt-map-tools__compare-top">
				<div class="rt-map-tools__head">
					<h2 class="rt-map-tools__title" id="{uid}-compare">Compare</h2>
					{@render closeButton()}
				</div>

				{#if levels.length}
					<div class="rt-map-tools__menu-wrap">
						<button
							type="button"
							class="rt-map-tools__level"
							aria-haspopup="menu"
							aria-expanded={levelOpen}
							aria-controls="{uid}-levels"
							bind:this={levelButton}
							onclick={toggleLevel}
						>
							<Icon name={current?.icon ?? 'scale'} size={20} />
							<span class="rt-map-tools__grow">Compare by {current?.label.toLowerCase()}</span>
							<span class="rt-map-tools__chevron" class:rt-map-tools__chevron--open={levelOpen}>
								<Icon name="chevron-down" size={18} />
							</span>
						</button>
						{#if levelOpen}
							<div
								class="rt-map-tools__menu"
								role="menu"
								id="{uid}-levels"
								aria-label="Compare by"
								tabindex="-1"
								bind:this={levelMenu}
								onkeydown={(e) => menuKeys(e, levelButton)}
							>
								{#each levels as l (l.id)}
									<button
										type="button"
										role="menuitemradio"
										aria-checked={l.id === level}
										class="rt-map-tools__item"
										class:rt-map-tools__item--on={l.id === level}
										tabindex="-1"
										onclick={() => pickLevel(l.id)}
									>
										<span class="rt-map-tools__item-icon"><Icon name={l.icon} size={20} /></span>
										<span class="rt-map-tools__grow">{l.label}</span>
										{#if l.id === level}<Icon name="check" size={18} />{/if}
									</button>
								{/each}
							</div>
						{/if}
					</div>
				{/if}

				<div class="rt-map-tools__pair">
					<div class="rt-map-tools__side">
						<span class="rt-map-tools__side-name">
							<span class="rt-map-tools__dot"></span>This {current?.noun ?? 'place'}
						</span>
						<b class="rt-map-tools__ellipsis">{thisName || '—'}</b>
					</div>
					<div class="rt-map-tools__menu-wrap">
						<button
							type="button"
							class="rt-map-tools__side rt-map-tools__side--pick"
							class:rt-map-tools__side--open={otherOpen}
							aria-haspopup="listbox"
							aria-expanded={otherOpen}
							aria-controls="{uid}-options"
							disabled={!options.length}
							bind:this={otherButton}
							onclick={toggleOther}
						>
							<span class="rt-map-tools__side-name">
								<span class="rt-map-tools__dot rt-map-tools__dot--other"></span>Compare with
							</span>
							<span class="rt-map-tools__ellipsis"
								>{other?.name ?? (options.length ? 'Pick one' : 'None yet')}</span
							>
							<span class="rt-map-tools__side-chevron"><Icon name="chevron-down" size={16} /></span>
						</button>
						{#if otherOpen}
							<div
								class="rt-map-tools__menu rt-map-tools__menu--options"
								role="listbox"
								id="{uid}-options"
								aria-label="Compare with"
								tabindex="-1"
								bind:this={otherList}
								onkeydown={(e) => menuKeys(e, otherButton)}
							>
								{#each options as o (o.id)}
									<button
										type="button"
										role="option"
										aria-selected={o.id === otherId}
										class="rt-map-tools__item rt-map-tools__item--option"
										class:rt-map-tools__item--on={o.id === otherId}
										tabindex="-1"
										onclick={() => pickOther(o.id)}
									>
										<span class="rt-map-tools__grow rt-map-tools__option">
											<span>{o.name}</span>
											{#if o.note}<span class="rt-map-tools__note">{o.note}</span>{/if}
										</span>
										{#if o.id === otherId}<Icon name="check" size={18} />{/if}
									</button>
								{/each}
							</div>
						{/if}
					</div>
				</div>
			</div>

			<div class="rt-map-tools__rows">
				{#each rows as row (row.label)}
					<CompareRow {...row} layout="split" />
				{:else}
					<p class="rt-map-tools__empty rt-map-tools__empty--rows">{emptyText}</p>
				{/each}
				{#if rows.length && source}<p class="rt-map-tools__source">{source}</p>{/if}
			</div>
		</section>
	{:else}
		<button
			type="button"
			class="rt-map-tools__pill"
			aria-expanded="false"
			onclick={() => openStage('compare')}
		>
			<span class="rt-map-tools__pill-name">Compare</span>
			<b class="rt-map-tools__ellipsis">{summary}</b>
		</button>
	{/if}

	<div class="rt-map-tools__footer">
		<Button variant="ghost" onclick={onclearall}>Clear all</Button>
		<Button variant="secondary" onclick={onsave}>Save comparison</Button>
	</div>
</aside>

<style>
	.rt-map-tools {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		width: 100%;
		height: 100%;
		min-height: 0;
		box-sizing: border-box;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	/* Cards and pills — Paper, the 40 squircle, Lift. */
	.rt-map-tools__card,
	.rt-map-tools__pill {
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}
	.rt-map-tools__card--metric {
		flex: none;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 1.5rem;
		max-height: 100%;
		overflow-y: auto;
		box-sizing: border-box;
	}
	.rt-map-tools__card--compare {
		flex: 1 1 auto;
		min-height: 0;
		display: flex;
		flex-direction: column;
	}

	.rt-map-tools__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		min-height: 2.75rem;
		margin: -0.5rem -0.5rem 0 0;
	}
	.rt-map-tools__title {
		margin: 0 0.25rem;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-map-tools__close {
		flex: none;
	}

	/* Layer tiles. */
	.rt-map-tools__tiles {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.5rem;
	}
	.rt-map-tools__tile {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.5rem;
		width: 100%;
		padding: 0.875rem 1rem;
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		color: var(--rt-ink);
		font: inherit;
		font-weight: 600;
		text-align: left;
		cursor: pointer;
		transition: box-shadow 120ms ease-out;
	}
	.rt-map-tools__tile:hover {
		box-shadow: inset 0 0 0 1px var(--rt-line);
	}
	.rt-map-tools__tile[aria-pressed='true'] {
		box-shadow: inset 0 0 0 2px var(--rt-ink);
	}

	/* Collapsed card: a 64px pill. */
	.rt-map-tools__pill {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		height: 4rem;
		padding: 0 1.75rem;
		border: 0;
		color: var(--rt-ink);
		font: inherit;
		text-align: left;
		cursor: pointer;
	}
	.rt-map-tools__pill b {
		font-weight: 600;
	}
	.rt-map-tools__pill-name {
		flex: none;
		color: var(--rt-ink-2);
	}

	/* Compare card. */
	.rt-map-tools__compare-top {
		flex: none;
		position: relative;
		z-index: 3;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding: 1.25rem 1.25rem 1rem;
		border-bottom: 1px solid var(--rt-line);
	}
	.rt-map-tools__compare-top .rt-map-tools__head {
		margin: -0.25rem -0.25rem 0.25rem 0;
	}
	.rt-map-tools__menu-wrap {
		position: relative;
		min-width: 0;
	}
	.rt-map-tools__level {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		width: 100%;
		height: 3.25rem;
		padding: 0 1rem;
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		color: var(--rt-ink);
		font: inherit;
		font-weight: 600;
		text-align: left;
		cursor: pointer;
	}
	.rt-map-tools__grow {
		flex: 1;
		min-width: 0;
	}
	.rt-map-tools__chevron {
		display: flex;
		transition: transform 120ms ease-out;
	}
	.rt-map-tools__chevron--open {
		transform: rotate(180deg);
	}

	.rt-map-tools__menu {
		position: absolute;
		left: 0;
		right: 0;
		top: calc(100% + 0.5rem);
		z-index: 4;
		padding: 0.5rem;
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}
	.rt-map-tools__menu:focus {
		outline: none;
	}
	.rt-map-tools__menu--options {
		left: auto;
		width: 16.25rem;
		max-height: 20rem;
		overflow-y: auto;
	}
	.rt-map-tools__item {
		display: flex;
		align-items: center;
		gap: 0.875rem;
		width: 100%;
		height: 3rem;
		padding: 0 0.75rem;
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: transparent;
		color: var(--rt-ink);
		font: inherit;
		font-weight: 600;
		text-align: left;
		cursor: pointer;
	}
	.rt-map-tools__item:hover,
	.rt-map-tools__item--on {
		background: var(--rt-wash);
	}
	.rt-map-tools__item-icon {
		display: flex;
		color: var(--rt-ink-2);
	}
	.rt-map-tools__item--option {
		height: auto;
		min-height: 3.25rem;
		padding: 0.375rem 0.75rem;
		gap: 0.75rem;
	}
	.rt-map-tools__option {
		display: flex;
		flex-direction: column;
	}
	.rt-map-tools__note {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 400;
		color: var(--rt-ink-2);
	}

	/* This … / Compare with … */
	.rt-map-tools__pair {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.5rem;
		margin-top: 0.25rem;
	}
	.rt-map-tools__side {
		position: relative;
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding: 0.625rem 0.875rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		box-sizing: border-box;
	}
	.rt-map-tools__side b {
		font-weight: 600;
	}
	.rt-map-tools__side--pick {
		width: 100%;
		padding-right: 2.25rem;
		border: 0;
		background: var(--rt-paper);
		color: var(--rt-ink);
		font: inherit;
		font-weight: 600;
		text-align: left;
		cursor: pointer;
	}
	.rt-map-tools__side--pick:disabled {
		cursor: default;
		opacity: var(--rt-disabled-opacity);
	}
	.rt-map-tools__side--open {
		box-shadow: inset 0 0 0 2px var(--rt-ink);
	}
	.rt-map-tools__side-name {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 400;
		color: var(--rt-ink-2);
	}
	.rt-map-tools__side-chevron {
		position: absolute;
		right: 0.875rem;
		top: 1.5rem;
		display: flex;
	}
	.rt-map-tools__dot {
		flex: none;
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		background: var(--rt-ink);
	}
	/* The "Compare with" side: the Map ramp's 4th stop, the canvas's compare blue. */
	.rt-map-tools__dot--other {
		background: var(--rt-map-ramp-4);
	}
	.rt-map-tools__ellipsis {
		max-width: 100%;
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.rt-map-tools__rows {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		overscroll-behavior: contain;
		display: flex;
		flex-direction: column;
		padding: 0 1.25rem 1.25rem;
	}
	.rt-map-tools__source {
		margin: 0;
		padding: 0.75rem 0.25rem 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-map-tools__empty {
		margin: 0 0.25rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-map-tools__empty--rows {
		padding: 1.25rem 0.25rem 0;
		margin: 0;
	}

	.rt-map-tools__footer {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.25rem 0.5rem 0;
	}

	.rt-map-tools button:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: 2px;
	}
	.rt-map-tools__item:focus-visible {
		outline-offset: -2px;
	}
</style>
