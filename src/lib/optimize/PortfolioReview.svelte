<script>
	import Button from '#lib/components/Button/Button.svelte';
	import ChoiceList from '#lib/components/ChoiceList/ChoiceList.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import MathRows from './MathRows.svelte';
	import PlanButton from './PlanButton.svelte';
	import Snowball from './Snowball.svelte';
	import HelpPrompt from '#lib/HelpPrompt.svelte';
	import { featureOn } from '#lib/features.js';
	import { assetOf } from '#lib/doors/assets.js';
	import { CONSULT, editLink, reviewLink } from '#lib/doors/links.js';
	import { costsOf, countOf, isKnown, percent, signedUsd, usd } from '#lib/doors/numbers.js';
	import { COACHING } from './advisors.js';
	import { FINE_PRINT } from './assumptions.js';
	import { GOALS, bestOf, cashText, fewOptions, isOption, planTotals, timeFor } from './moves.js';
	import { comingUp, openingLine, whatIsMissing } from './review.js';

	let { houses, moves, goal, plan, loading = false, ongoal, ontoggle } = $props();

	const LOADING_ROWS = [0, 1, 2];

	const known = $derived(houses.filter(isKnown));
	const unknown = $derived(houses.filter((house) => !isKnown(house)));
	const whole = $derived(moves.filter((move) => !move.houseId));
	const rows = $derived(
		known
			.map((house) => {
				const options = moves.filter((move) => move.houseId === house.id && isOption(move));
				return {
					house,
					first: options[0] ?? null,
					best: bestOf(options, goal),
					added: options.filter((move) => plan.includes(move.id)),
					rank: options.length ? moves.indexOf(options[0]) : Infinity,
					flow: costsOf(house).cashFlow
				};
			})
			.sort((a, b) => (a.rank === b.rank ? 0 : a.rank - b.rank))
	);
	const today = $derived(planTotals(houses, moves, []));
	const after = $derived(planTotals(houses, moves, plan));
	const soon = $derived(comingUp(houses));
	const share = (n) => (n === null ? '–' : percent(n));
	const figures = $derived([
		{ label: 'Cash flow / mo', was: signedUsd(today.cashFlow), now: signedUsd(after.cashFlow) },
		{
			label: 'Cash flow / yr',
			was: signedUsd(today.cashFlow * 12),
			now: signedUsd(after.cashFlow * 12)
		},
		{ label: 'Return on equity', was: share(today.onEquity), now: share(after.onEquity) }
	]);
	const lower = (text) => `${text.charAt(0).toLowerCase()}${text.slice(1)}`;
	const flowText = ({ house, flow }) =>
		flow < 0 && assetOf(house) === 'househack'
			? `Costs you ${usd(-flow)} a month to live there`
			: `${flow < 0 ? 'Loses' : 'Makes'} ${usd(Math.abs(flow))} a month`;
	const bestText = (move) =>
		`${GOALS.find(({ id }) => id === goal).best}: ${lower(move.short)}${
			move.apply ? `, ${move.cash < 0 ? cashText(move) : signedUsd(move.gain)}` : ''
		}`;
	const gainOf = ({ added, first }) =>
		added.length ? added.reduce((sum, move) => sum + move.gain, 0) : (first?.gain ?? null);
</script>

{#snippet photo(house)}
	<span class="plan__photo">
		{#if house.image}<img src={house.image} alt="" />{:else}<Icon name="home" size={24} />{/if}
	</span>
{/snippet}

<div class="plan">
	<p class="plan__lead">
		{#if loading}<Skeleton width="20rem" />{:else}{openingLine(known)}{/if}
	</p>
	{#if loading || known.length}
		<div class="plan__goal">
			<h2>What matters most to you?</h2>
			<ChoiceList
				label="What matters most to you?"
				options={GOALS}
				selected={[goal]}
				onpick={ongoal}
			/>
		</div>
	{/if}
	<div class="plan__columns">
		<div class="plan__main">
			<section>
				<h2>Your properties</h2>
				{#if loading || known.length > 1}<p>Houses with the quickest wins come first.</p>{/if}
				<ul>
					{#if loading}
						{#each LOADING_ROWS as row (row)}
							<li>
								<div class="plan__row">
									<span class="plan__photo"></span>
									<span class="plan__words">
										<b><Skeleton width="9rem" /></b>
										<small><Skeleton width="7rem" /></small>
										<span><Skeleton width="12rem" /></span>
									</span>
								</div>
							</li>
						{/each}
					{/if}
					{#each rows as row (row.house.id)}
						{@const gain = gainOf(row)}
						<li>
							<a class="plan__row" href={reviewLink(row.house.id)}>
								{@render photo(row.house)}
								<span class="plan__words">
									<b>{row.house.address}</b>
									<small>{flowText(row)}</small>
									{#if row.added.length}
										<span>
											✓ In my plan: {row.added.map((move) => lower(move.short)).join(', ')}
										</span>
									{:else if row.first}
										<span>Start with: {lower(row.first.short)}</span>
										{#if row.best !== row.first}<small>{bestText(row.best)}</small>{/if}
									{:else}<span>No changes to suggest</span>{/if}
								</span>
								<span class="plan__gain">
									{#if gain !== null}
										<b class:plan__up={gain >= 0}>{signedUsd(gain)}</b>
										<small>a month</small>
									{:else if row.first}<small>{timeFor(row.first)}</small>{/if}
								</span>
								<Icon name="chevron-right" size={18} />
							</a>
						</li>
					{/each}
					{#each unknown as house (house.id)}
						{@const missing = whatIsMissing(house)}
						<li>
							<a class="plan__row" href={editLink(house.id, missing.step)}>
								{@render photo(house)}
								<span class="plan__words">
									<b>{house.address}</b>
									<small>Not reviewed yet. Add {missing.text} and we’ll look at it.</small>
								</span>
								<Icon name="chevron-right" size={18} />
							</a>
						</li>
					{/each}
				</ul>
			</section>
			{#if fewOptions(houses, moves)}<HelpPrompt {...COACHING} />{/if}
			{#if whole.length}
				<section>
					<h2>Across your whole portfolio</h2>
					{#each whole as move (move.id)}
						<details>
							<summary>
								<b>{move.title}</b>
								{#if move.headline}
									<span class="plan__gain"><b>{move.headline}</b><small>{move.caption}</small></span
									>
								{/if}
							</summary>
							<div class="plan__more">
								<p>{move.why}</p>
								{#if move.extra === 'snowball'}<Snowball houses={known} />{/if}
								{#if move.apply}<div><PlanButton {move} {plan} {ontoggle} /></div>{/if}
								{#if move.rows.length}<MathRows rows={move.rows} note={move.note} />{/if}
							</div>
						</details>
					{/each}
				</section>
			{/if}
		</div>
		{#if known.length}
			<aside aria-live="polite" aria-label="My plan">
				<h2>My plan</h2>
				<dl>
					{#each figures as figure (figure.label)}
						<div>
							<dt>{figure.label}</dt>
							<dd>
								{#if figure.was !== figure.now}<s>{figure.was}</s>{/if}
								{figure.now}
							</dd>
						</div>
					{/each}
					<div>
						<dt>{after.cash < 0 ? 'Cash you’d have' : 'Cash needed'}</dt>
						<dd>{usd(Math.abs(after.cash))}</dd>
					</div>
				</dl>
				<p>
					{after.count
						? `${countOf(after.count, 'option', 'options')} in your plan. Nothing changes in My doors.`
						: 'Open a house and add an option to see what it would do to your whole portfolio.'}
				</p>
				{#if featureOn('consult')}<Button href={CONSULT}>Talk through my plan</Button>{/if}
				{#if soon.length}
					<h3>Coming up</h3>
					<dl>
						{#each soon as date (date.short)}
							<div>
								<dt>{date.short}</dt>
								<dd>{date.date}</dd>
							</div>
						{/each}
					</dl>
				{/if}
			</aside>
		{/if}
	</div>
	<small>{FINE_PRINT}</small>
</div>

<style>
	.plan,
	.plan__main,
	section,
	aside {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		min-width: 0;
	}
	.plan__main {
		gap: var(--rt-space-6);
	}
	h2,
	h3,
	p,
	ul,
	dl,
	dd {
		margin: 0;
	}
	h2 {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
	}
	h3 {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	h3,
	b,
	dd {
		font-weight: var(--rt-weight-semibold);
	}
	p,
	dt,
	s,
	small {
		color: var(--rt-ink-2);
	}
	small {
		display: block;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.plan__lead {
		max-width: var(--rt-width-read);
		color: var(--rt-ink);
	}
	.plan__goal {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.plan__columns {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		align-items: start;
		gap: var(--rt-space-6);
	}
	ul {
		padding: 0;
		list-style: none;
	}
	.plan__row,
	summary {
		display: flex;
		align-items: center;
		gap: var(--rt-space-4);
		padding: var(--rt-space-3) 0;
		border-bottom: 1px solid var(--rt-line);
		color: inherit;
		text-decoration: none;
	}
	.plan__photo {
		display: grid;
		flex: none;
		place-items: center;
		overflow: hidden;
		width: 5rem;
		height: 4rem;
		border-radius: var(--rt-radius-card);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
	}
	.plan__photo img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.plan__words {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.plan__gain {
		flex: none;
		margin-left: auto;
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	.plan__up {
		color: var(--rt-up);
	}
	summary {
		cursor: pointer;
	}
	.plan__more {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-4) 0;
	}
	aside {
		padding: var(--rt-space-5);
		border-radius: var(--rt-radius-well);
		background: var(--rt-wash);
	}
	dl div {
		display: flex;
		justify-content: space-between;
		gap: var(--rt-space-4);
		padding: var(--rt-space-2) 0;
		border-bottom: 1px solid var(--rt-line);
	}
	dd {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	s {
		font-weight: var(--rt-weight-regular);
	}
	@media (min-width: 1024px) {
		.plan__columns {
			grid-template-columns: minmax(0, 1fr) 22rem;
		}
		aside {
			position: sticky;
			top: var(--rt-space-5);
		}
	}
</style>
