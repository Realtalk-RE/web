<script module>
	import buy from './icons/buy.svg';
	import pass from './icons/pass.svg';
	import counter from './icons/counter.svg';

	/** The poll's answers from canvas artboard 11, with their illustrated icons. */
	export const pollAnswers = [
		{ id: 'buy', label: 'Buy', icon: buy },
		{ id: 'pass', label: 'Pass', icon: pass },
		{ id: 'counter', label: 'Counter', icon: counter }
	];
</script>

<script>
	/**
	 * RealTalk DealPoll — canvas artboard 11 "Deal poll". A post that asks "Would you buy
	 * this?": the author row (Verified owner seal, time, market), the question, the linked
	 * property, then
	 *  - before you vote: 52px outlined pills with the illustrated answers;
	 *  - after: result bars (the leading answer on a Blue wash in Blue Text), a check on your
	 *    answer, "Change vote", a one-line "Say why" composer, and others' reasons tagged
	 *    with their answer.
	 * Percentages come from `counts`, so they always add up.
	 */
	import Avatar from '../Avatar/Avatar.svelte';
	import Badge from '../Badge/Badge.svelte';
	import Tag from '../Tag/Tag.svelte';
	import Icon from '../Icon/Icon.svelte';
	import Button from '../Button/Button.svelte';

	let {
		avatarSrc = '',
		handle = '',
		verified = false,
		time = '',
		cityLabel = '',
		prompt = '',
		question = 'Would you buy this?',
		property = null, // { image, imageAlt, price, was, specs, href }
		answers = pollAnswers,
		counts = {}, // { buy: 61, pass: 88, counter: 47 } — before your vote
		pick = $bindable(''),
		daysLeft = 0,
		reasons = [], // [{ avatarSrc, who, answer: 'pass', text }]
		canChange = true,
		oncomment
	} = $props();

	let draft = $state('');
	const uid = $props.id();

	const tally = $derived(
		Object.fromEntries(answers.map((a) => [a.id, (counts[a.id] ?? 0) + (a.id === pick ? 1 : 0)]))
	);
	const total = $derived(Object.values(tally).reduce((sum, n) => sum + n, 0));
	const lead = $derived(
		answers.reduce((best, a) => (tally[a.id] > tally[best] ? a.id : best), answers[0]?.id)
	);
	const answerFor = (id) => answers.find((a) => a.id === id);

	function post() {
		if (!draft.trim()) return;
		oncomment?.(draft.trim());
		draft = '';
	}
</script>

<article class="rt-deal-poll">
	<Avatar src={avatarSrc} seed={handle} alt="" size={40} />
	<div class="rt-deal-poll__main">
		<div class="rt-deal-poll__ask">
			<span class="rt-deal-poll__head">
				<b>{handle}</b>
				{#if verified}<Badge kind="verified-owner" />{/if}
				{#if time}<span class="rt-deal-poll__soft">{time}</span>{/if}
				{#if cityLabel}<Tag kind="city" size="plain" label={cityLabel} href="#{cityLabel}" />{/if}
			</span>
			<span>{prompt}</span>
		</div>

		{#if property}
			<a class="rt-deal-poll__property" href={property.href ?? '#'}>
				<img src={property.image} alt={property.imageAlt ?? ''} />
				<span class="rt-deal-poll__property-words">
					<span
						><b>{property.price}</b>{#if property.was}<s>{property.was}</s>{/if}</span
					>
					<span class="rt-deal-poll__soft">{property.specs}</span>
				</span>
			</a>
		{/if}

		{#if !pick}
			<div class="rt-deal-poll__answers" role="group" aria-label={question}>
				{#each answers as answer (answer.id)}
					<button type="button" class="rt-deal-poll__answer" onclick={() => (pick = answer.id)}>
						<img src={answer.icon} alt="" width="32" height="32" />{answer.label}
					</button>
				{/each}
			</div>
		{:else}
			<div class="rt-deal-poll__answers" role="list" aria-label="Poll results">
				{#each answers as answer (answer.id)}
					{@const share = total ? tally[answer.id] / total : 0}
					<div
						class="rt-deal-poll__result"
						class:rt-deal-poll__result--lead={answer.id === lead}
						class:rt-deal-poll__result--mine={answer.id === pick}
						role="listitem"
					>
						<span class="rt-deal-poll__bar" style:width="{share * 100}%"></span>
						<span class="rt-deal-poll__result-row">
							<img src={answer.icon} alt="" width="32" height="32" />
							<span>{answer.label}</span>
							{#if answer.id === pick}
								<span role="img" aria-label="Your vote"
									><Icon name="check" size={18} stroke={2.5} /></span
								>
							{/if}
							<span class="rt-deal-poll__pct">{Math.round(share * 100)}%</span>
						</span>
					</div>
				{/each}
			</div>
		{/if}

		<div class="rt-deal-poll__foot">
			<span>{total.toLocaleString('en-US')} votes · {daysLeft} days left</span>
			{#if pick && canChange}
				<button type="button" onclick={() => (pick = '')}>Change vote</button>
			{/if}
		</div>

		{#if pick}
			<div class="rt-deal-poll__composer">
				<label class="rt-deal-poll__hidden" for="rt-why-{uid}">Say why in one line</label>
				<input
					id="rt-why-{uid}"
					maxlength="80"
					placeholder="Say why in one line"
					bind:value={draft}
					onkeydown={(e) => e.key === 'Enter' && (e.preventDefault(), post())}
				/>
				<Button variant="secondary" size="compact" disabled={!draft.trim()} onclick={post}
					>Post</Button
				>
			</div>
			{#if reasons.length}
				<div class="rt-deal-poll__reasons">
					{#each reasons as reason, i (i)}
						{@const answer = answerFor(reason.answer)}
						<div class="rt-deal-poll__reason">
							<Avatar src={reason.avatarSrc} seed={reason.who} alt="" size={32} />
							<span class="rt-deal-poll__reason-words">
								<span class="rt-deal-poll__reason-head">
									<b>{reason.who}</b>
									{#if answer}
										<img src={answer.icon} alt="" width="16" height="16" />
										<span class="rt-deal-poll__soft">{answer.label}</span>
									{/if}
								</span>
								<span>{reason.text}</span>
							</span>
						</div>
					{/each}
				</div>
			{/if}
		{/if}
	</div>
</article>

<style>
	.rt-deal-poll {
		display: flex;
		gap: 0.75rem;
		padding: var(--rt-space-5) 1.5rem;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	b {
		font-weight: 600;
	}
	.rt-deal-poll__main {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.rt-deal-poll__ask {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.rt-deal-poll__head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.rt-deal-poll__soft {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	/* Linked property: an outlined pill, photo at its radius − 6. */
	.rt-deal-poll__property {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: var(--rt-space-2);
		border-radius: calc(var(--rt-radius-squircle-24) + 0.25rem);
		corner-shape: var(--rt-corner-shape);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		color: inherit;
		text-decoration: none;
	}
	.rt-deal-poll__property img {
		width: 4rem;
		height: 4rem;
		object-fit: cover;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.125rem);
		corner-shape: var(--rt-corner-shape);
	}
	.rt-deal-poll__property-words {
		display: flex;
		flex-direction: column;
	}
	.rt-deal-poll__property-words > span:first-child {
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
	}
	.rt-deal-poll__property s {
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}

	.rt-deal-poll__answers {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.rt-deal-poll__answer {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		height: 3.25rem;
		padding: 0 var(--rt-space-5) 0 0.75rem;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		color: var(--rt-ink);
		font: inherit;
		font-weight: 600;
		text-align: left;
		cursor: pointer;
	}
	@media (hover: hover) {
		.rt-deal-poll__answer:hover {
			background: var(--rt-wash);
		}
	}

	.rt-deal-poll__result {
		position: relative;
		height: 3.25rem;
		overflow: hidden;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
	}
	.rt-deal-poll__bar {
		position: absolute;
		inset: 0 auto 0 0;
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--rt-ink) 6%, transparent);
		transition: width var(--rt-motion-slow) ease-out;
	}
	.rt-deal-poll__result--lead .rt-deal-poll__bar {
		background: linear-gradient(
			90deg,
			color-mix(in srgb, var(--rt-blue) 16%, transparent),
			color-mix(in srgb, var(--rt-blue) 6%, transparent)
		);
	}
	.rt-deal-poll__result-row {
		position: relative;
		height: 100%;
		padding: 0 var(--rt-space-5) 0 0.75rem;
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.rt-deal-poll__result--lead .rt-deal-poll__result-row {
		color: var(--rt-blue-text);
	}
	.rt-deal-poll__result--lead,
	.rt-deal-poll__result--mine {
		font-weight: 600;
	}
	.rt-deal-poll__result-row > span[role='img'] {
		display: flex;
	}
	.rt-deal-poll__pct {
		margin-left: auto;
	}

	.rt-deal-poll__foot {
		display: flex;
		justify-content: space-between;
		align-items: center;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-deal-poll__foot button {
		height: 2rem;
		padding: 0;
		border: 0;
		background: none;
		color: var(--rt-ink);
		font: inherit;
		font-weight: 600;
		text-decoration: underline;
		cursor: pointer;
	}

	.rt-deal-poll__composer {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.rt-deal-poll__hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
	}
	.rt-deal-poll__composer input {
		flex: 1;
		min-width: 0;
		height: 2.75rem;
		box-sizing: border-box;
		padding: 0 1rem;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink);
		font: inherit;
		outline: none;
	}
	.rt-deal-poll__composer input:focus-visible {
		box-shadow: 0 0 0 2px var(--rt-blue);
	}

	.rt-deal-poll__reasons {
		display: flex;
		flex-direction: column;
		border-top: 1px solid var(--rt-line);
	}
	.rt-deal-poll__reason {
		display: flex;
		align-items: flex-start;
		gap: 0.75rem;
		padding: 0.75rem 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.rt-deal-poll__reason-words {
		display: flex;
		flex-direction: column;
	}
	.rt-deal-poll__reason-head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.rt-deal-poll button:focus-visible,
	.rt-deal-poll a:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>
