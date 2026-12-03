<script>
	import { onMount, tick } from 'svelte';
	import Icon, { ICONS } from '../Icon/Icon.svelte';
	import Button from '../Button/Button.svelte';
	import { burst } from '../Confetti/Confetti.svelte';
	import {
		LOT,
		STREET,
		box,
		buildingOf,
		groundOf,
		lotCentre,
		lotPad,
		project
	} from '../PortfolioCity/city.js';
	import {
		BOARD_SIDE,
		MAX_DOORS,
		buildBoard,
		buy,
		cellOf,
		createGame,
		netWorth,
		pass,
		pathOf,
		play,
		rentOf,
		rollDice,
		totalRent,
		upgrade,
		upgradeCost
	} from './engine.js';

	let { markets = [], doors = [], storageKey = 'rt-doors-game', inline = false, onwin } = $props();

	const STEP_MS = 170;
	const DICE_FRAMES = 4;
	const DICE_MS = 520;
	const PITCH = LOT + STREET;
	const MARKER_SCALE = 0.07;
	const MARKER_RADIUS = 11;
	const MARKER_LIFT = 26;
	const CAR_CENTRE = project(4.5, 9);
	const GROUP_TINTS = [
		'var(--rt-map-ramp-2)',
		'var(--rt-map-ramp-3)',
		'var(--rt-map-ramp-4)',
		'var(--rt-map-ramp-end)'
	];
	const CORNER_ICONS = { start: 'key', event: 'star', repairs: 'wrench', refi: 'bank' };
	const CORNER_LABELS = {
		start: 'Start. Rent day',
		event: 'Surprise',
		repairs: 'Repairs',
		refi: 'Refinance'
	};
	const money = (n) => `${n < 0 ? '−' : ''}$${Math.abs(Math.round(n)).toLocaleString('en-US')}`;

	const ground = groundOf(BOARD_SIDE);
	const pad = lotPad();
	const padTop = pad[2].points;
	const markerAt = lotCentre(MARKER_LIFT);
	const carParts = [...box('car', 0, 0, 1, 9, 18, 6), ...box('glassoff', 1, 5, 7, 7, 8, 4)];
	const cells = Array.from({ length: BOARD_SIDE * BOARD_SIDE }, (_, i) => ({
		column: i % BOARD_SIDE,
		row: Math.floor(i / BOARD_SIDE)
	})).sort((a, b) => a.column + a.row - (b.column + b.row) || a.column - b.column);

	const orderedMarkets = $derived(
		[...markets].sort(
			(a, b) =>
				doors.filter((d) => d.market === b.code).length -
				doors.filter((d) => d.market === a.code).length
		)
	);
	const board = $derived(buildBoard(orderedMarkets));
	const tileAt = $derived(
		new Map(
			board.map((tile) => {
				const { column, row } = cellOf(tile.index);
				return [`${column}:${row}`, tile];
			})
		)
	);

	let game = $state(null);
	let expanded = $state(false);
	let shownPosition = $state(0);
	let rolling = $state(false);
	let shownDice = $state([1, 1]);
	let selectedIndex = $state(-1);
	let closeButton = $state();
	let pill = $state();
	let stage = $state();
	let ready = $state(false);

	const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

	const worth = $derived(game ? netWorth(board, game) : 0);
	const progress = $derived(game ? Math.min(1, Math.max(0, worth / game.goal)) : 0);
	const rentDay = $derived(game ? totalRent(board, game.owned) : 0);
	const offerTile = $derived(game?.offer ? board[game.offer.tile] : null);
	const doorCount = $derived(
		game ? Object.values(game.owned).reduce((sum, count) => sum + count, 0) : 0
	);
	const selected = $derived(selectedIndex >= 0 ? board[selectedIndex] : null);
	const carAt = $derived(carPoint(shownPosition));
	const line = $derived(selected ? readoutOf(selected) : (game?.log[0] ?? ''));

	function carPoint(index) {
		const { column, row } = cellOf(index);
		const last = BOARD_SIDE - 1;
		const spanX = STREET + column * PITCH;
		const spanY = STREET + row * PITCH;
		let x = spanX + LOT / 2;
		let y = spanY + LOT / 2;
		if (row === 0) y = STREET / 2;
		if (row === last) y = spanY + LOT + STREET / 2;
		if (column === 0) x = STREET / 2;
		if (column === last) x = spanX + LOT + STREET / 2;
		const [px, py] = project(x, y);
		return [px - CAR_CENTRE[0], py - CAR_CENTRE[1]];
	}

	function buildingFor(tile, count) {
		if (count <= 1) {
			return buildingOf({
				type: tile.kind === 'house' ? 'single-family' : 'duplex',
				units: count,
				rented: true
			});
		}
		return buildingOf({ type: 'multifamily', units: count * 2, rented: true });
	}

	function load() {
		try {
			const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
			if (saved?.game?.owned && saved.game.goal && saved.game.position < 12) return saved;
		} catch {
			return null;
		}
		return null;
	}

	function save() {
		try {
			localStorage.setItem(storageKey, JSON.stringify({ game, expanded }));
		} catch {
			return;
		}
	}

	function newGame() {
		game = createGame(board, doors);
		shownPosition = 0;
		shownDice = [1, 1];
		selectedIndex = -1;
	}

	onMount(() => {
		const saved = load();
		if (saved) {
			game = saved.game;
			expanded = saved.expanded;
			shownPosition = saved.game.position;
			shownDice = saved.game.dice;
		} else {
			newGame();
		}
		ready = true;
	});

	$effect(() => {
		if (ready && game) save();
	});

	async function open() {
		expanded = true;
		await tick();
		closeButton?.focus();
	}

	async function close() {
		expanded = false;
		await tick();
		pill?.focus();
	}

	function onKeydown(event) {
		if (event.key === 'Escape' && expanded) close();
	}

	function celebrateIfWon(next) {
		if (next.phase !== 'won') return;
		if (stage) burst(stage);
		onwin?.();
	}

	async function roll() {
		if (rolling || game.phase !== 'roll') return;
		rolling = true;
		selectedIndex = -1;
		const dice = rollDice();
		const result = play(board, game, dice);
		if (reducedMotion()) {
			shownDice = dice;
		} else {
			for (let i = 0; i < DICE_FRAMES; i += 1) {
				shownDice = rollDice();
				await wait(DICE_MS / DICE_FRAMES);
			}
			shownDice = dice;
			await wait(DICE_MS / DICE_FRAMES);
			for (const index of pathOf(game.position, dice[0] + dice[1])) {
				shownPosition = index;
				await wait(STEP_MS);
			}
		}
		shownPosition = result.position;
		game = result;
		rolling = false;
		celebrateIfWon(result);
	}

	function decide(next) {
		game = next;
		celebrateIfWon(next);
	}

	function select(index) {
		selectedIndex = selectedIndex === index ? -1 : index;
	}

	function activate(event, run) {
		if (event.key !== 'Enter' && event.key !== ' ') return;
		event.preventDefault();
		run();
	}

	function describe(tile) {
		if (tile.type !== 'property') return CORNER_LABELS[tile.type];
		const count = game.owned[tile.index] ?? 0;
		const place = `${tile.marketName} ${tile.kindLabel.toLowerCase()}`;
		if (!count) return `${place}, for sale, ${money(tile.price)}`;
		const rent = money(rentOf(board, game.owned, tile));
		return `${place}, yours, ${count} ${count === 1 ? 'door' : 'doors'}, rent ${rent}`;
	}

	function readoutOf(tile) {
		if (tile.type !== 'property') return CORNER_LABELS[tile.type];
		const count = game.owned[tile.index] ?? 0;
		const place = `${tile.marketName} ${tile.kindLabel.toLowerCase()}`;
		if (!count) return `${place} · for sale ${money(tile.price)}`;
		const noun = count === 1 ? 'door' : 'doors';
		return `${place} · ${count} ${noun} · rent ${money(rentOf(board, game.owned, tile))}`;
	}
</script>

<svelte:window onkeydown={onKeydown} />

{#snippet face(part)}
	<polygon
		class="rt-game__face rt-game__face--{part.side} is-{part.material}"
		points={part.points}
	/>
{/snippet}

{#snippet markerIcon(name)}
	<g transform="translate({markerAt[0]} {markerAt[1]})">
		<g class="rt-game__marker">
			<circle r={MARKER_RADIUS} />
			<path d={ICONS[name]} transform="scale({MARKER_SCALE}) translate(-128 -128)" />
		</g>
	</g>
{/snippet}

{#snippet town(interactive)}
	<svg
		class="rt-game__stage"
		bind:this={stage}
		viewBox={ground.viewBox.join(' ')}
		role={interactive ? 'group' : 'presentation'}
		aria-label={interactive ? 'Your town. Roll the dice to move around it.' : undefined}
	>
		{#each ground.slab as part, i (i)}{@render face(part)}{/each}
		{#each ground.lanes as [from, to], i (i)}
			<line class="rt-game__lane" x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} />
		{/each}

		{#each cells as cell (`${cell.column}:${cell.row}`)}
			{@const tile = tileAt.get(`${cell.column}:${cell.row}`)}
			{@const origin = project(STREET + cell.column * PITCH, STREET + cell.row * PITCH)}
			{@const count = tile?.type === 'property' ? (game.owned[tile.index] ?? 0) : 0}
			<g transform="translate({origin[0]} {origin[1]})">
				{#if tile}
					<g
						class="rt-game__lot"
						class:is-current={tile.index === shownPosition}
						class:is-selected={tile.index === selectedIndex}
						role={interactive ? 'button' : undefined}
						tabindex={interactive ? 0 : undefined}
						aria-label={interactive ? describe(tile) : undefined}
						aria-pressed={interactive ? tile.index === selectedIndex : undefined}
						onclick={interactive ? () => select(tile.index) : undefined}
						onkeydown={interactive ? (e) => activate(e, () => select(tile.index)) : undefined}
					>
						{#each pad as part, i (i)}
							<polygon
								class="rt-game__face rt-game__face--{part.side} is-pad"
								class:is-tinted={tile.type === 'property' && part.side === 'top'}
								style:--tint={tile.type === 'property'
									? GROUP_TINTS[tile.group % GROUP_TINTS.length]
									: undefined}
								points={part.points}
							/>
						{/each}
						<polygon class="rt-game__ring" points={padTop} />
						{#if count}
							{#key `${tile.index}:${count}`}
								<g class="rt-game__build">
									{#each buildingFor(tile, count).parts as part, i (i)}{@render face(part)}{/each}
								</g>
							{/key}
						{:else if tile.type !== 'property'}
							{@render markerIcon(CORNER_ICONS[tile.type])}
						{:else if offerTile?.index === tile.index && game.offer.type === 'buy'}
							{@render markerIcon('tag')}
						{/if}
					</g>
				{:else}
					<g class="rt-game__lot" aria-hidden="true">
						{#each pad as part, i (i)}{@render face(part)}{/each}
					</g>
				{/if}
			</g>
		{/each}

		<g
			class="rt-game__car"
			style:transform="translate({carAt[0]}px, {carAt[1]}px)"
			aria-hidden="true"
		>
			{#each carParts as part, i (i)}{@render face(part)}{/each}
		</g>
	</svg>
{/snippet}

{#if ready && game && markets.length}
	<aside class="rt-game" class:rt-game--inline={inline} aria-label="Doors game">
		{#if !expanded}
			<button
				bind:this={pill}
				type="button"
				class="rt-game__pill"
				aria-expanded="false"
				aria-controls="rt-game-panel"
				aria-label="Open the doors game. {money(game.cash)} cash."
				onclick={open}
			>
				<span class="rt-game__thumb">{@render town(false)}</span>
				<span class="rt-game__pill-text">
					<span class="rt-game__pill-title">Doors game</span>
					<span class="rt-game__pill-meta">{money(game.cash)}</span>
				</span>
				<span class="rt-game__pill-bar" aria-hidden="true">
					<span class="rt-game__fill" style:width="{progress * 100}%"></span>
				</span>
			</button>
		{:else}
			<section id="rt-game-panel" class="rt-game__panel">
				<header class="rt-game__head">
					<div class="rt-game__titles">
						<h2 class="rt-game__title">Doors game</h2>
						<p class="rt-game__goal">Grow your net worth to {money(game.goal)}</p>
					</div>
					<button
						type="button"
						class="rt-game__icon"
						aria-label="New game"
						onclick={newGame}
						disabled={rolling}
					>
						<Icon name="refresh" size={20} />
					</button>
					<button
						bind:this={closeButton}
						type="button"
						class="rt-game__icon"
						aria-label="Shrink game"
						aria-expanded="true"
						aria-controls="rt-game-panel"
						onclick={close}
					>
						<Icon name="chevron-down" size={20} />
					</button>
				</header>

				<div class="rt-game__town">{@render town(true)}</div>

				<p class="rt-game__line" aria-live="polite">{line}</p>

				<div class="rt-game__controls">
					<div class="rt-game__dice">
						{#each shownDice as face, i (i)}
							<span class="rt-game__die" class:rt-game__die--rolling={rolling}>{face}</span>
						{/each}
					</div>
					<div class="rt-game__actions">
						{#if game.phase === 'won'}
							<Button variant="primary" size="compact" onclick={newGame}>Play again</Button>
						{:else if game.phase === 'decide' && offerTile}
							{#if game.offer.type === 'buy'}
								<Button variant="primary" size="compact" onclick={() => decide(buy(board, game))}>
									Buy {money(offerTile.price)}
								</Button>
							{:else}
								<Button
									variant="primary"
									size="compact"
									disabled={game.owned[offerTile.index] >= MAX_DOORS}
									onclick={() => decide(upgrade(board, game))}
								>
									Add door {money(upgradeCost(offerTile))}
								</Button>
							{/if}
							<Button variant="tertiary" size="compact" onclick={() => (game = pass(game))}>
								Pass
							</Button>
						{:else}
							<Button variant="primary" size="compact" disabled={rolling} onclick={roll}>
								Roll dice
							</Button>
						{/if}
					</div>
				</div>

				<dl class="rt-game__stats">
					<div>
						<dt>Cash</dt>
						<dd>{money(game.cash)}</dd>
					</div>
					<div>
						<dt>Net worth</dt>
						<dd>{money(worth)}</dd>
					</div>
					<div>
						<dt>Doors</dt>
						<dd>{doorCount}</dd>
					</div>
					<div>
						<dt>Rent day</dt>
						<dd class="rt-game__up">+{money(rentDay)}</dd>
					</div>
				</dl>

				<div
					class="rt-game__progress"
					role="progressbar"
					aria-label="Progress to goal"
					aria-valuemin="0"
					aria-valuemax="100"
					aria-valuenow={Math.round(progress * 100)}
				>
					<span class="rt-game__fill" style:width="{progress * 100}%"></span>
				</div>
			</section>
		{/if}
	</aside>
{/if}

<style>
	.rt-game {
		--city-shade: var(--rt-ink);
		--city-wall: var(--rt-paper);
		--city-road: var(--rt-line);
		--city-pad: var(--rt-wash);
		--city-leaf: color-mix(in srgb, var(--rt-ink-2) 38%, var(--rt-paper));
		--city-roofoff: color-mix(in srgb, var(--rt-ink-2) 60%, var(--rt-paper));
		--city-glass: color-mix(in srgb, var(--rt-blue) 45%, var(--rt-paper));
		--city-glassoff: color-mix(in srgb, var(--rt-ink-2) 45%, var(--rt-paper));
		--city-stroke: color-mix(in srgb, var(--rt-ink) 16%, transparent);
		position: fixed;
		right: 1rem;
		bottom: 1rem;
		z-index: 40;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	:global([data-theme='dark']) .rt-game {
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
		:global(:root:not([data-theme='light'])) .rt-game {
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

	@media (max-width: 767px) {
		.rt-game {
			right: 0.75rem;
			bottom: calc(5.75rem + env(safe-area-inset-bottom, 0rem));
		}
	}

	.rt-game.rt-game--inline {
		position: static;
		z-index: auto;
	}

	.rt-game--inline .rt-game__pill,
	.rt-game--inline .rt-game__panel {
		width: 100%;
		box-sizing: border-box;
		box-shadow: inset 0 0 0 1px var(--rt-line);
	}

	.rt-game--inline .rt-game__panel {
		transform-origin: top center;
	}

	.rt-game__pill {
		position: relative;
		display: grid;
		justify-items: center;
		width: 7.5rem;
		padding: 0.25rem 0.5rem 0.625rem;
		border: none;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
		color: inherit;
		font: inherit;
		text-align: center;
		cursor: pointer;
		overflow: hidden;
		transition: transform 160ms cubic-bezier(0.2, 0.8, 0.2, 1);
	}

	.rt-game__pill:hover {
		transform: translateY(-2px);
	}

	.rt-game__pill:focus-visible,
	.rt-game__icon:focus-visible,
	.rt-game__lot:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-game__thumb {
		display: block;
		width: 100%;
		pointer-events: none;
	}

	.rt-game__pill-text {
		display: grid;
		line-height: var(--rt-meta-line);
	}

	.rt-game__pill-title {
		font-size: var(--rt-meta-size);
		font-weight: 600;
	}

	.rt-game__pill-meta {
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}

	.rt-game__pill-bar {
		position: absolute;
		inset: auto 0 0 0;
		height: 0.1875rem;
		background: var(--rt-line);
	}

	.rt-game__fill {
		display: block;
		height: 100%;
		background: var(--rt-blue);
		transition: width 300ms ease;
	}

	.rt-game__panel {
		width: min(24rem, calc(100vw - 1.5rem));
		padding: 1rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		transform-origin: bottom right;
		animation: rt-game-in 240ms cubic-bezier(0.2, 0.8, 0.2, 1);
	}

	@keyframes rt-game-in {
		from {
			opacity: 0;
			transform: scale(0.9);
		}
	}

	.rt-game__head {
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}

	.rt-game__titles {
		flex: 1;
		min-width: 0;
	}

	.rt-game__title {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
	}

	.rt-game__goal {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-game__icon {
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: none;
		border-radius: var(--rt-radius-pill);
		background: transparent;
		color: var(--rt-ink-2);
		cursor: pointer;
	}

	.rt-game__icon:hover:not(:disabled) {
		background: var(--rt-wash);
		color: var(--rt-ink);
	}

	.rt-game__icon:disabled {
		opacity: var(--rt-disabled-opacity);
		cursor: default;
	}

	.rt-game__town {
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-screen-tint);
		overflow: hidden;
	}

	.rt-game__stage {
		display: block;
		width: 100%;
		height: auto;
	}

	.rt-game__face {
		--city-face: var(--city-wall);
		fill: var(--city-face);
		stroke: var(--city-stroke);
		stroke-width: 0.6;
		stroke-linejoin: round;
		vector-effect: non-scaling-stroke;
	}
	.rt-game__face--left {
		fill: color-mix(in srgb, var(--city-face) 90%, var(--city-shade));
	}
	.rt-game__face--right {
		fill: color-mix(in srgb, var(--city-face) 78%, var(--city-shade));
	}
	.rt-game__face.is-tinted {
		fill: color-mix(in srgb, var(--tint) 55%, var(--city-pad));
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
	.rt-game__face.is-shadow {
		fill: color-mix(in srgb, var(--city-shade) 14%, transparent);
		stroke: none;
	}
	.rt-game__lane {
		stroke: var(--rt-paper);
		stroke-width: 1.4;
		stroke-dasharray: 6 7;
	}

	.rt-game__lot {
		outline: none;
		-webkit-tap-highlight-color: transparent;
	}
	.rt-game__lot[role='button'] {
		cursor: pointer;
	}
	.rt-game__ring {
		fill: none;
		stroke: transparent;
		stroke-width: 2;
		vector-effect: non-scaling-stroke;
		pointer-events: none;
	}
	.is-selected .rt-game__ring {
		stroke: var(--rt-ink-2);
	}
	.is-current .rt-game__ring {
		stroke: var(--rt-blue);
		stroke-width: 3;
	}
	.rt-game__lot:focus-visible .rt-game__ring {
		stroke: var(--rt-blue);
		stroke-width: 3;
	}

	.rt-game__marker circle {
		fill: var(--rt-paper);
		stroke: var(--rt-ink);
		stroke-width: 1.5;
	}
	.rt-game__marker path {
		fill: var(--rt-ink);
	}

	.rt-game__car {
		pointer-events: none;
		transition: transform 150ms linear;
	}

	.rt-game__line {
		margin: 0.5rem 0;
		min-height: 2.25rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		text-wrap: balance;
	}

	.rt-game__controls {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
	}

	.rt-game__dice {
		display: flex;
		gap: 0.5rem;
	}

	.rt-game__die {
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
		font-size: var(--rt-title-size);
		font-weight: 600;
	}

	.rt-game__die--rolling {
		animation: rt-game-shake 130ms linear infinite;
	}

	@keyframes rt-game-shake {
		50% {
			transform: rotate(8deg) translateY(-2px);
		}
	}

	.rt-game__actions {
		display: flex;
		gap: 0.375rem;
	}

	.rt-game__stats {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.5rem;
		margin: 0.75rem 0 0.5rem;
	}

	.rt-game__stats div {
		min-width: 0;
	}

	.rt-game__stats dt {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-game__stats dd {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
	}

	.rt-game__up {
		color: var(--rt-up);
	}

	.rt-game__progress {
		height: 0.25rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
		overflow: hidden;
	}

	@media (prefers-reduced-motion: no-preference) {
		.rt-game__build {
			animation: rt-game-rise 0.5s cubic-bezier(0.2, 0.8, 0.2, 1) both;
		}
		.rt-game__marker {
			animation: rt-game-bob 2.4s ease-in-out infinite;
		}
	}
	@keyframes rt-game-rise {
		from {
			transform: translateY(-18px);
			opacity: 0;
		}
	}
	@keyframes rt-game-bob {
		50% {
			transform: translateY(-4px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.rt-game__panel,
		.rt-game__die--rolling {
			animation: none;
		}
		.rt-game__car,
		.rt-game__fill,
		.rt-game__pill {
			transition: none;
		}
	}
</style>
