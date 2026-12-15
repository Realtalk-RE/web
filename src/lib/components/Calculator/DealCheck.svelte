<script>
	/**
	 * RealTalk DealCheck — "Have a deal?" One set of numbers checked every way at once: a
	 * long-term rental, rented by the room, a BRRRR and a flip (./dealCheck.js). A modal dialog
	 * (a Squircle 40 card on Lift; a sheet from the bottom on phones) in three stages:
	 *  1. describe — the person writes the deal in their own words. "Fill in the numbers" reads
	 *     it with rules (./dealParse.js — no model, same words → same numbers), each number
	 *     flagged "From your words". Any number the rules couldn't place is named so the person
	 *     can type it in.
	 *  2. numbers — every field at once; blanks fall back to the defaults the result lists.
	 *  3. result — the strategies ranked by yearly return on the cash you put in, most
	 *     profitable first ("Most profitable rented by the room: 18% a year on your cash."),
	 *     the top one marked "Most profitable". Each row: the verdict Tag (rule 02: Works in Up
	 *     green, Doesn't work in Ink), the deciding figure, its return on cash, and why. Under
	 *     it, what we assumed (rule 03: every number has a source).
	 * An algorithm, not a model: the same numbers always give the same ranking.
	 *
	 * onrun:     () => Promise<boolean> | boolean — return false to keep the result hidden
	 *            (the free meter).
	 */
	import Button from '../Button/Button.svelte';
	import Tag from '../Tag/Tag.svelte';
	import Icon from '../Icon/Icon.svelte';
	import { cleanNumber } from './cashFlow.js';
	import { dealCheck, dealFields, returnLabel } from './dealCheck.js';
	import { parseDeal } from './dealParse.js';

	let { open = $bindable(false), context = '', locked = false, onrun, onclose, upsell } = $props();

	const uid = $props.id();
	const blankValues = () => Object.fromEntries(dealFields.map((f) => [f.key, '']));

	let stage = $state('describe');
	let description = $state('');
	let values = $state(blankValues());
	let filled = $state([]);
	let unplaced = $state([]); // numbers the rules couldn't place
	let busy = $state(false);
	let error = $state('');
	let dialog;

	const result = $derived(dealCheck(values));
	const ready = $derived(Number(values.price) > 0);
	const shownStrategies = $derived(
		locked
			? [result.strategies.find((s) => s.id === result.best) ?? result.strategies[0]].filter(
					Boolean
				)
			: result.strategies
	);

	$effect(() => {
		if (!dialog) return;
		if (open && !dialog.open) dialog.showModal();
		if (!open && dialog.open) dialog.close();
	});

	function close() {
		open = false;
		onclose?.();
	}

	function startOver() {
		stage = 'describe';
		description = '';
		values = blankValues();
		filled = [];
		unplaced = [];
		error = '';
	}

	function fill() {
		if (!description.trim()) return;
		error = '';
		const read = parseDeal(description.trim());
		values = { ...blankValues(), ...read.values };
		filled = read.filled;
		unplaced = read.leftovers.map((l) => l.text);
		stage = 'numbers';
	}

	async function check() {
		if (!ready || busy) return;
		busy = true;
		try {
			if (onrun && (await onrun()) === false) return;
			stage = 'result';
		} finally {
			busy = false;
		}
	}

	function edit(key, text) {
		values[key] = cleanNumber(text);
		filled = filled.filter((k) => k !== key);
	}

	const verdictTag = {
		works: { kind: 'sentiment', direction: 'up', label: 'Works' },
		close: { kind: 'plain', label: 'Close' },
		no: { kind: 'sentiment', direction: 'down', label: 'Doesn’t work' },
		missing: { kind: 'plain', label: 'Needs a number' }
	};
</script>

<dialog
	bind:this={dialog}
	class="rt-deal"
	aria-labelledby="rt-deal-title-{uid}"
	oncancel={(e) => {
		e.preventDefault();
		close();
	}}
>
	<!-- The scrim darkens the page in light Ink, in both modes (like Paywall's). Escape and the
	     close button are the keyboard ways out; a click here is the pointer one. -->
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div class="rt-deal__scrim" data-theme="light" aria-hidden="true" onclick={close}></div>
	<div class="rt-deal__card">
		<header class="rt-deal__head">
			<div class="rt-deal__heading">
				<h2 id="rt-deal-title-{uid}" class="rt-deal__title">
					{stage === 'result' ? 'Your deal, every way' : 'Have a deal?'}
				</h2>
				{#if context && stage !== 'result'}<p class="rt-deal__context">{context}</p>{/if}
			</div>
			<Button variant="ghost" shape="circle" size="compact" onclick={close} aria-label="Close">
				<Icon name="x" size={20} />
			</Button>
		</header>

		<div class="rt-deal__body">
			{#if stage === 'describe'}
				<p class="rt-deal__lead">
					Tell us about it like you’d tell a friend. We’ll check it as a rental, by the room, a
					BRRRR and a flip.
				</p>
				<label class="rt-deal__label" for="rt-deal-describe-{uid}">The deal, in your words</label>
				<textarea
					id="rt-deal-describe-{uid}"
					class="rt-deal__describe"
					rows="5"
					maxlength="4000"
					placeholder="6 bed in Columbus, asking 240k. Needs about 40k of work. Rooms nearby go for 750."
					bind:value={description}></textarea>
				<p class="rt-deal__fine">
					We only use numbers you write. Anything you leave out, we estimate and say so.
				</p>
				{#if error}<p class="rt-deal__error" role="alert">{error}</p>{/if}
				<div class="rt-deal__actions">
					<Button variant="primary" onclick={fill} disabled={!description.trim() || busy}>
						{busy ? 'Reading your numbers…' : 'Fill in the numbers'}
					</Button>
					<Button variant="link" onclick={() => (stage = 'numbers')}>Enter them myself</Button>
				</div>
			{:else if stage === 'numbers'}
				<p class="rt-deal__lead">
					{#if filled.length}
						We filled in {filled.length} number{filled.length === 1 ? '' : 's'} from what you wrote. Check
						them, add any you know, and leave the rest blank.
					{:else}
						Add what you know. Only the price is required; blanks use the estimates we list.
					{/if}
				</p>
				{#if unplaced.length}
					<p class="rt-deal__fine">
						We couldn’t tell what {unplaced.join(' and ')}
						{unplaced.length === 1 ? 'was' : 'were'} for. Add {unplaced.length === 1
							? 'it'
							: 'them'}
						to the right field.
					</p>
				{/if}
				<div class="rt-deal__fields">
					{#each dealFields as field (field.key)}
						<div class="rt-deal__field">
							<label class="rt-deal__label" for="rt-deal-{field.key}-{uid}">
								{field.label}
								{#if filled.includes(field.key)}<Tag kind="accent" label="From your words" />{/if}
							</label>
							<div class="rt-deal__input">
								{#if field.prefix}<span aria-hidden="true">{field.prefix}</span>{/if}
								<input
									id="rt-deal-{field.key}-{uid}"
									inputmode="decimal"
									autocomplete="off"
									placeholder={field.placeholder}
									value={values[field.key]}
									oninput={(e) => edit(field.key, e.currentTarget.value)}
									onkeydown={(e) => e.key === 'Enter' && check()}
								/>
								{#if field.suffix}<span aria-hidden="true">{field.suffix}</span>{/if}
							</div>
						</div>
					{/each}
				</div>
				<div class="rt-deal__actions">
					<Button variant="primary" onclick={check} disabled={!ready || busy}
						>Check this deal</Button
					>
					<Button variant="link" onclick={() => (stage = 'describe')}>Back</Button>
				</div>
			{:else}
				<p class="rt-deal__summary">{result.summary}</p>
				<ul class="rt-deal__strategies">
					{#each shownStrategies as s (s.id)}
						<li class="rt-deal__strategy" class:rt-deal__strategy--quiet={s.verdict === 'missing'}>
							<div class="rt-deal__strategy-head">
								<span class="rt-deal__strategy-name">{s.name}</span>
								{#if s.id === result.best}<Tag kind="accent" label="Most profitable" />{/if}
								<Tag {...verdictTag[s.verdict]} />
							</div>
							{#if s.figure}
								<span class="rt-deal__figure" class:rt-deal__figure--up={s.verdict === 'works'}
									>{s.figure}</span
								>
							{/if}
							{#if s.verdict !== 'missing' && s.returnRate != null && Number.isFinite(s.cashIn)}
								<span class="rt-deal__return">{returnLabel(s)}</span>
							{/if}
							<p class="rt-deal__why">{s.why}</p>
						</li>
					{/each}
				</ul>
				{#if locked && upsell}{@render upsell()}{/if}
				{#if result.assumptions.length}
					<p class="rt-deal__fine">
						<b>Sources:</b>
						{filled.length
							? 'your description and the numbers you typed'
							: 'the numbers you typed'}.
						<b>We assumed:</b>
						{result.assumptions.join('; ')}.
					</p>
				{/if}
				<div class="rt-deal__actions">
					<Button variant="outline" onclick={() => (stage = 'numbers')}>Edit numbers</Button>
					<Button variant="link" onclick={startOver}>Check another deal</Button>
				</div>
			{/if}
		</div>
	</div>
</dialog>

<style>
	/* The dialog fills the viewport; the scrim and the card sit inside it. */
	.rt-deal {
		width: 100vw;
		max-width: 100vw;
		height: 100dvh;
		max-height: 100dvh;
		margin: 0;
		padding: 2rem 1rem;
		box-sizing: border-box;
		border: none;
		background: none;
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
	}
	.rt-deal::backdrop {
		background: none;
	}
	.rt-deal[open] {
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.rt-deal__scrim {
		position: fixed;
		inset: 0;
		background: color-mix(in srgb, var(--rt-ink) 45%, transparent);
	}

	.rt-deal__card {
		position: relative;
		display: flex;
		flex-direction: column;
		width: min(40rem, 100%);
		max-height: 100%;
		min-height: 0;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		overflow: hidden;
	}
	@media (prefers-reduced-motion: no-preference) {
		.rt-deal[open] .rt-deal__card {
			animation: rt-deal-rise var(--rt-motion) var(--rt-motion-ease);
		}
	}
	@keyframes rt-deal-rise {
		from {
			opacity: 0;
			transform: translateY(1rem);
		}
	}
	.rt-deal__head {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem;
		padding: 1.5rem 1.5rem 0 2rem;
	}
	.rt-deal__heading {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		min-width: 0;
	}
	.rt-deal__title {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}
	.rt-deal__context {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.rt-deal__body {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: 1rem 2rem 2rem;
		overflow-y: auto;
	}
	.rt-deal__lead {
		margin: 0;
		color: var(--rt-ink-2);
	}

	.rt-deal__label {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		color: var(--rt-ink-2);
	}
	.rt-deal__describe {
		width: 100%;
		box-sizing: border-box;
		padding: 1rem var(--rt-space-5);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font: inherit;
		resize: vertical;
	}
	.rt-deal__describe:focus-visible,
	.rt-deal__input:focus-within {
		outline: var(--rt-focus-ring);
		outline-offset: -1px;
	}
	.rt-deal__fine {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-deal__fine b {
		font-weight: 600;
		color: var(--rt-ink);
	}
	.rt-deal__error {
		margin: 0;
		color: var(--rt-error);
	}

	.rt-deal__fields {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem 0.75rem;
	}
	.rt-deal__field {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		min-width: 0;
	}
	.rt-deal__input {
		display: flex;
		align-items: center;
		gap: 0.25rem;
		height: 3rem;
		padding: 0 1rem;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		color: var(--rt-ink-2);
	}
	.rt-deal__input input {
		flex: 1;
		min-width: 0;
		border: none;
		background: none;
		color: var(--rt-ink);
		font: inherit;
		font-weight: 600;
		outline: none;
	}

	.rt-deal__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
		padding-top: 0.25rem;
	}

	.rt-deal__summary {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-deal__strategies {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
		border-top: 1px solid var(--rt-line);
	}
	.rt-deal__strategy {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		padding: 1rem 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.rt-deal__strategy--quiet {
		color: var(--rt-ink-2);
	}
	.rt-deal__strategy-head {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
	}
	.rt-deal__strategy-name {
		font-weight: 600;
	}
	.rt-deal__figure {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.rt-deal__figure--up {
		color: var(--rt-up);
	}
	.rt-deal__return {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-deal__why {
		margin: 0;
		color: var(--rt-ink-2);
	}

	/* Phones: a sheet from the bottom, the full width. */
	@media (max-width: 639px) {
		.rt-deal {
			padding: 2rem 0 0;
		}
		.rt-deal[open] {
			align-items: flex-end;
		}
		.rt-deal__card {
			width: 100%;
			max-height: 92dvh;
			border-radius: var(--rt-radius-squircle-40) var(--rt-radius-squircle-40) 0 0;
		}
		.rt-deal__head {
			padding: var(--rt-space-5) 1rem 0 var(--rt-space-5);
		}
		.rt-deal__body {
			padding: 1rem 1.25rem calc(1.5rem + env(safe-area-inset-bottom, 0px));
		}
		.rt-deal__fields {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
