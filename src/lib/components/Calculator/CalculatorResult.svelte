<script>
	/**
	 * RealTalk CalculatorResult — canvas artboard N4b "Calculator · result, post, next steps".
	 * "Cash flow after every bill" over the number in Display (rule 02: Up green with a rising
	 * line, Ink with a falling one when negative), the run count and what we estimated, then
	 * one 52px bar per line item — each filled to its share of rent (Rent leads in a Blue
	 * wash and Blue Text; costs fill in 6% Ink), with an "Estimated" tag on guesses — and its
	 * Sources link (rule 03).
	 * Under it, a Wash Squircle 32 panel to post the result to the market's forum: avatar,
	 * a note, the market tag and Post — or, once posted, an Up check and "View post".
	 * The panel only shows when there's an `onpost` to handle it (a page with no forum to post
	 * to leaves it out rather than pretending to post).
	 */
	import Avatar from '../Avatar/Avatar.svelte';
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';
	import Tag from '../Tag/Tag.svelte';
	import { cashFlowRows, estimateNote, money } from './cashFlow.js';
	import { formatValue } from './calculators.js';

	let {
		result, // from cashFlow() — the cash flow calculator's shape
		summary, // or any calculator's run(values) (./calculators.js); wins over `result`
		runs = 1,
		sourcesLabel = '',
		sourcesHref = '#',
		avatarSrc = '',
		cityLabel = '',
		forumName = '',
		note = $bindable(''),
		posted = false,
		postHref = '#',
		onpost
	} = $props();

	const uid = $props.id();
	const shown = $derived(
		summary ?? {
			label: 'Cash flow after every bill',
			value: result.cashFlow,
			format: 'money',
			per: '/mo',
			up: result.cashFlow >= 0,
			note: estimateNote(result),
			rows: cashFlowRows(result)
		}
	);
	const up = $derived(shown.up);
	const rows = $derived(shown.rows);
	// Each bar fills to its share of the lead row (Rent, Sale price, Refi loan…).
	const base = $derived(rows.find((row) => row.lead)?.amount || 1);
	const width = (amount) =>
		`${Math.min(100, Math.max(6, (Math.abs(amount) / base) * 100)).toFixed(1)}%`;
</script>

<div class="rt-calc-result">
	<div class="rt-calc-result__numbers">
		<div class="rt-calc-result__head">
			<span class="rt-calc-result__total">
				<span class="rt-calc-result__label">{shown.label}</span>
				<span class="rt-calc-result__value" class:rt-calc-result__value--up={up}>
					<Icon name={up ? 'trend-up' : 'trend-down'} size={26} stroke={2.5} />
					{formatValue(shown.value, shown.format)}{#if shown.per}<span
							class="rt-calc-result__per">{shown.per}</span
						>{/if}
				</span>
			</span>
			<span class="rt-calc-result__note">Run {runs} · {shown.note}</span>
		</div>

		{#each rows as row (row.label)}
			<div class="rt-calc-result__row" class:rt-calc-result__row--lead={row.lead}>
				<span class="rt-calc-result__fill" style:width={width(row.amount)}></span>
				<span class="rt-calc-result__words">
					<span>{row.label}</span>
					{#if row.estimated}<Tag kind="accent" label="Estimated" />{/if}
					<span class="rt-calc-result__amount">{money(row.amount)}</span>
				</span>
			</div>
		{/each}

		{#if sourcesLabel}<a class="rt-calc-result__sources" href={sourcesHref}>{sourcesLabel}</a>{/if}
	</div>

	{#if onpost || posted}
	<div class="rt-calc-result__post">
		{#if posted}
			<p class="rt-calc-result__posted" role="status">
				<span class="rt-calc-result__check"><Icon name="check" size={20} /></span>
				<span class="rt-calc-result__posted-text">
					<b>Posted to the {forumName} forum.</b> Numbers and sources are attached.
				</span>
				<a href={postHref}>View post</a>
			</p>
		{:else}
			<div class="rt-calc-result__compose">
				<Avatar src={avatarSrc} alt="" size={40} />
				<label class="rt-calc-result__hidden" for="rt-calc-note-{uid}"
					>Add a note to your post</label
				>
				<input
					id="rt-calc-note-{uid}"
					class="rt-calc-result__input"
					placeholder="Add a note, then post this result"
					bind:value={note}
				/>
				{#if cityLabel}<Tag kind="city" label={cityLabel} />{/if}
				<Button variant="primary" shape="squircle" onclick={onpost}>Post</Button>
			</div>
		{/if}
	</div>
	{/if}
</div>

<style>
	.rt-calc-result {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	.rt-calc-result__numbers {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.rt-calc-result__head {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 1rem;
	}
	.rt-calc-result__total {
		display: flex;
		flex-direction: column;
	}
	.rt-calc-result__label {
		color: var(--rt-ink-2);
	}
	.rt-calc-result__value {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
		color: var(--rt-ink);
	}
	.rt-calc-result__value--up {
		color: var(--rt-up);
	}
	.rt-calc-result__per {
		font-size: var(--rt-body-size);
		font-weight: 400;
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink-2);
	}
	.rt-calc-result__note {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		text-align: right;
	}

	.rt-calc-result__row {
		position: relative;
		height: 3.25rem;
		overflow: hidden;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
	}
	.rt-calc-result__fill {
		position: absolute;
		inset: 0 auto 0 0;
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--rt-ink) 6%, transparent);
		transition: width 400ms ease-out;
	}
	.rt-calc-result__row--lead .rt-calc-result__fill {
		background: linear-gradient(
			90deg,
			color-mix(in srgb, var(--rt-blue) 16%, transparent),
			color-mix(in srgb, var(--rt-blue) 6%, transparent)
		);
	}
	.rt-calc-result__words {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.625rem;
		height: 100%;
		padding: 0 1.25rem;
	}
	.rt-calc-result__row--lead .rt-calc-result__words {
		color: var(--rt-blue-text);
		font-weight: 600;
	}
	.rt-calc-result__amount {
		margin-left: auto;
		font-weight: 600;
	}
	@media (prefers-reduced-motion: reduce) {
		.rt-calc-result__fill {
			transition: none;
		}
	}

	.rt-calc-result__sources {
		align-self: flex-end;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		color: var(--rt-blue-text);
		text-decoration: none;
	}

	/* Squircle 32 = Squircle 40 − 8px. */
	.rt-calc-result__post {
		padding: 1rem;
		border-radius: calc(var(--rt-radius-squircle-40) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}
	.rt-calc-result__compose {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.rt-calc-result__input {
		flex: 1;
		min-width: 0;
		height: 3rem;
		box-sizing: border-box;
		padding: 0 1rem;
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		outline: none;
		font: inherit;
		color: var(--rt-ink);
	}
	.rt-calc-result__input::placeholder {
		color: var(--rt-ink-2);
	}
	.rt-calc-result__input:focus-visible {
		box-shadow: inset 0 0 0 2px var(--rt-blue);
	}
	.rt-calc-result__hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
	}

	.rt-calc-result__posted {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-height: 3rem;
		margin: 0;
	}
	.rt-calc-result__check {
		display: flex;
		color: var(--rt-up);
	}
	.rt-calc-result__posted-text {
		flex: 1;
	}
	.rt-calc-result__posted b {
		font-weight: 600;
	}
	.rt-calc-result__posted a {
		font-weight: 600;
		color: var(--rt-blue-text);
		text-decoration: none;
	}

	.rt-calc-result__sources:focus-visible,
	.rt-calc-result__posted a:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>
