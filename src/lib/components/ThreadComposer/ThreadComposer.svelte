<script>
	/**
	 * RealTalk ThreadComposer — the centered "New thread" dialog. A Lift Squircle 40 sheet,
	 * 600px wide (full width minus 16px on a phone):
	 *  - header: Cancel (left), the title (center), nothing on the right — subtract first;
	 *  - the author row: 40px avatar on the thread line, the handle, then the forum chips
	 *    (single-select, with the illustrated category icons — the one place rule says those
	 *    icons belong) and the market, if set;
	 *  - a growing "What's new?" field, then a row of 20px line-icon tools: Poll, Listing,
	 *    Calculation, Market. No emoji picker (no emoji anywhere in the product) and no
	 *    photo/GIF tool until there is somewhere to store media;
	 *  - Poll: two options prefilled Yes / No, "Add another option" up to four, "Ends in 24h"
	 *    (tap to cycle 1h → 7d), "Remove poll";
	 *  - Listing: pick one of `listings`, shown as a PropertyCard;
	 *  - Poll, Listing and Calculation are one toggle: a post holds at most one, and picking
	 *    one replaces whichever was there;
	 *  - Calculation: the cash-flow calculator's six inputs with a live CalcBars preview —
	 *    the numbers in the post are exactly the numbers on the form (rule 03: dated);
	 *  - "Add to thread": a small avatar row that opens another post under this one;
	 *  - footer: "Post options" left, Post right — the one filled-blue
	 *    action in the sheet (rule 01). Post stays disabled until there is something to post.
	 * `tools` opens a new thread with those tools already added ('poll' | 'calc' | 'listing') —
	 * the feed composer's attach chips (canvas N5) hand their picks over this way.
	 * mode 'edit' keeps only the words: polls and attachments can't
	 * change after people have voted or replied.
	 *
	 * Built on the native <dialog> (showModal) so focus is trapped, Escape cancels and the
	 * page behind is inert. Emits `onsubmit(draft)` and `oncancel()`; the screen owns saving.
	 */
	import Avatar from '../Avatar/Avatar.svelte';
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';
	import Input from '../Input/Input.svelte';
	import Tag from '../Tag/Tag.svelte';
	import CalcBars from '../CalcBars/CalcBars.svelte';
	import PropertyCard from '../PropertyCard/PropertyCard.svelte';
	import AddPropertyForm from '../AddPropertyForm/AddPropertyForm.svelte';
	import { forumCategories } from '../CategoryTabs/CategoryTabs.svelte';
	import { cashFlow, cashFlowRows, estimateNote, money } from '../Calculator/cashFlow.js';

	let {
		open = $bindable(false),
		mode = 'new', // 'new' | 'edit'
		title = mode === 'edit' ? 'Edit post' : 'New thread',
		avatarSrc = '',
		handle = '',
		category = 'single-family',
		cityLabel = '',
		body = '',
		listings = [],
		tools = [],
		lookupProperty = undefined,
		uploadPropertyPhoto = undefined,
		createProperty = undefined,
		busy = false,
		error = '',
		maxLength = 2000,
		onsubmit,
		oncancel
	} = $props();

	const POLL_DURATIONS = [1, 6, 24, 72, 168];
	const MIN_OPTIONS = 2;
	const MAX_OPTIONS = 4;
	const MAX_THREAD = 9;
	const calcFields = [
		{ key: 'price', label: 'Price ($)' },
		{ key: 'down', label: 'Down (%)' },
		{ key: 'rate', label: 'Rate (%)' },
		{ key: 'rent', label: 'Rent ($/mo)' },
		{ key: 'tax', label: 'Tax ($/mo)' },
		{ key: 'ins', label: 'Insurance ($/mo)' }
	];
	const forums = forumCategories.filter((c) => c.id !== 'all');
	const uid = $props.id();

	let dialog = $state();
	let textField = $state();
	let draft = $state(freshDraft());
	let panel = $state('');

	function freshDraft() {
		return {
			category,
			cityLabel,
			body,
			poll: null, // { options: string[], hours: number }
			listing: null,
			calc: null, // { price, down, rate, rent, tax, ins } as typed
			thread: []
		};
	}

	// Each time the sheet opens it starts from the props (a fresh post, or the post being edited).
	$effect(() => {
		if (!dialog) return;
		if (open && !dialog.open) {
			draft = freshDraft();
			panel = '';
			if (mode === 'new') {
				// One attachment at a time: the first tool handed over wins.
				const tool = tools.find((t) => t !== 'listing' || listings.length || canAddProperty);
				if (tool === 'poll') togglePoll();
				else if (tool === 'calc') toggleCalc();
				else if (tool === 'listing') panel = 'listing';
			}
			dialog.showModal();
			// Start in the words, not on Cancel (showModal focuses the first control).
			queueMicrotask(() => {
				textField?.focus();
				textField?.setSelectionRange(draft.body.length, draft.body.length);
			});
		} else if (!open && dialog.open) {
			dialog.close();
		}
	});

	const calcResult = $derived(draft.calc ? cashFlow(draft.calc) : null);
	const filledThread = $derived(draft.thread.filter((t) => t.trim()));
	const tooLong = $derived(
		[draft.body, ...draft.thread].some((text) => text.length > maxLength)
	);
	const canPost = $derived(
		!busy &&
			!tooLong &&
			(mode === 'edit'
				? draft.body.trim().length > 0
				: draft.body.trim().length > 0 ||
					!!draft.poll ||
					!!draft.listing ||
					(!!draft.calc && !!Number(draft.calc.price) && !!Number(draft.calc.rent)))
	);
	const pollReady = $derived(
		!draft.poll || draft.poll.options.filter((o) => o.trim()).length >= 2
	);

	function cancel() {
		open = false;
		oncancel?.();
	}

	function handleCancelEvent(event) {
		// Escape: close through the same path as the Cancel button.
		event.preventDefault();
		cancel();
	}

	function grow(node) {
		const fit = () => {
			node.style.height = 'auto';
			node.style.height = `${node.scrollHeight}px`;
		};
		fit();
		node.addEventListener('input', fit);
		return { destroy: () => node.removeEventListener('input', fit) };
	}

	// Poll, Listing and Calculation are one toggle: a post carries at most one of them, so
	// turning one on clears the others.
	function togglePoll() {
		draft.poll = draft.poll ? null : { options: ['Yes', 'No'], hours: 24 };
		if (draft.poll) {
			draft.listing = null;
			draft.calc = null;
			if (panel === 'listing') panel = '';
		}
	}
	function cycleDuration() {
		const next = POLL_DURATIONS.indexOf(draft.poll.hours) + 1;
		draft.poll.hours = POLL_DURATIONS[next % POLL_DURATIONS.length];
	}
	function durationLabel(hours) {
		return hours < 24 ? `${hours}h` : hours === 24 ? '24h' : `${hours / 24}d`;
	}

	function toggleCalc() {
		draft.calc = draft.calc ? null : { price: '', down: '25', rate: '6.75', rent: '', tax: '', ins: '' };
		if (draft.calc) {
			draft.listing = null;
			draft.poll = null;
			if (panel === 'listing') panel = '';
		}
	}
	const canAddProperty = $derived(!!lookupProperty && !!createProperty);

	async function addProperty(fields) {
		chooseListing(await createProperty(fields));
	}

	function chooseListing(listing) {
		draft.listing = listing;
		draft.calc = null;
		draft.poll = null;
		panel = '';
	}

	function submit() {
		if (!canPost || !pollReady) return;
		const embed = draft.listing
			? { kind: 'property', listing: draft.listing }
			: draft.calc
				? { kind: 'calculation', calculation: { ...draft.calc } }
				: null;
		onsubmit?.({
			category: draft.category,
			cityLabel: draft.cityLabel.trim(),
			body: draft.body.trim(),
			poll: draft.poll
				? { options: draft.poll.options.map((o) => o.trim()).filter(Boolean), hours: draft.poll.hours }
				: null,
			embed,
			thread: filledThread.map((t) => t.trim())
		});
	}

	function onkeydown(event) {
		if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) submit();
	}
</script>

<dialog
	bind:this={dialog}
	class="rt-thread-composer"
	aria-labelledby="rt-thread-composer-title-{uid}"
	oncancel={handleCancelEvent}
	onclick={(event) => event.target === dialog && cancel()}
	{onkeydown}
>
	<div class="rt-thread-composer__sheet">
		<header class="rt-thread-composer__header">
			<button type="button" class="rt-thread-composer__cancel" onclick={cancel}>Cancel</button>
			<h2 id="rt-thread-composer-title-{uid}" class="rt-thread-composer__title">{title}</h2>
			<span></span>
		</header>

		<div class="rt-thread-composer__body">
			<div class="rt-thread-composer__post">
				<div class="rt-thread-composer__rail">
					<Avatar src={avatarSrc} alt="" size={40} />
					{#if mode === 'new'}<span class="rt-thread-composer__line"></span>{/if}
				</div>

				<div class="rt-thread-composer__main">
					<div class="rt-thread-composer__who">
						<span class="rt-thread-composer__handle">{handle}</span>
						{#if mode === 'new'}
							<Icon name="chevron-right" size={16} />
							<div class="rt-thread-composer__forums" role="radiogroup" aria-label="Forum">
								{#each forums as forum (forum.id)}
									<button
										type="button"
										role="radio"
										class="rt-thread-composer__chip"
										aria-checked={draft.category === forum.id}
										onclick={() => (draft.category = forum.id)}
									>
										<img src={forum.icon} alt="" width="16" height="16" />{forum.label}
									</button>
								{/each}
							</div>
						{/if}
						{#if draft.cityLabel.trim()}<Tag kind="city" size="plain" label={draft.cityLabel.trim()} />{/if}
					</div>

					<label class="rt-thread-composer__hidden" for="rt-thread-composer-text-{uid}">
						{mode === 'edit' ? 'Edit your post' : 'Write a post'}
					</label>
					<textarea
						id="rt-thread-composer-text-{uid}"
						class="rt-thread-composer__text"
						placeholder="What’s new?"
						rows="1"
						bind:value={draft.body}
						bind:this={textField}
						use:grow
					></textarea>
					{#if draft.body.length > maxLength - 200}
						<span class="rt-thread-composer__count" class:rt-thread-composer__count--over={draft.body.length > maxLength}>
							{maxLength - draft.body.length}
						</span>
					{/if}

					{#if draft.poll}
						<div class="rt-thread-composer__poll">
							{#each draft.poll.options.keys() as i (i)}
								<div class="rt-thread-composer__option-row">
									<label class="rt-thread-composer__hidden" for="rt-poll-{uid}-{i}">Option {i + 1}</label>
									<input
										id="rt-poll-{uid}-{i}"
										class="rt-thread-composer__option"
										maxlength="80"
										placeholder="Option {i + 1}"
										bind:value={draft.poll.options[i]}
									/>
									{#if draft.poll.options.length > MIN_OPTIONS}
										<button
											type="button"
											class="rt-thread-composer__remove rt-thread-composer__remove--inline"
											aria-label="Remove option {i + 1}"
											onclick={() => draft.poll.options.splice(i, 1)}
										>
											<Icon name="x" size={16} />
										</button>
									{/if}
								</div>
							{/each}
							{#if draft.poll.options.length < MAX_OPTIONS}
								<button
									type="button"
									class="rt-thread-composer__option rt-thread-composer__option--add"
									onclick={() => draft.poll.options.push('')}
								>
									Add another option
								</button>
							{/if}
							<div class="rt-thread-composer__poll-meta">
								<button type="button" class="rt-thread-composer__meta-button" onclick={cycleDuration}>
									Ends in {durationLabel(draft.poll.hours)}
								</button>
								<button type="button" class="rt-thread-composer__meta-button rt-thread-composer__meta-button--strong" onclick={togglePoll}>
									Remove poll
								</button>
							</div>
						</div>
					{/if}

					{#if draft.listing}
						<div class="rt-thread-composer__attached">
							<PropertyCard {...draft.listing} />
							<button type="button" class="rt-thread-composer__remove" aria-label="Remove listing" onclick={() => (draft.listing = null)}>
								<Icon name="x" size={16} />
							</button>
						</div>
					{/if}

					{#if draft.calc}
						<div class="rt-thread-composer__calc">
							<div class="rt-thread-composer__calc-fields">
								{#each calcFields as field (field.key)}
									<Input label={field.label} inputmode="decimal" bind:value={draft.calc[field.key]} />
								{/each}
							</div>
							{#if calcResult && calcResult.rent > 0 && Number(draft.calc.price) > 0}
								<CalcBars
									title="Cash flow"
									result="{money(calcResult.cashFlow)}/mo"
									up={calcResult.cashFlow >= 0}
									rows={cashFlowRows(calcResult).map((r) => ({ label: r.label, amount: r.amount, display: money(r.amount) }))}
									note="{estimateNote(calcResult)} · leave tax or insurance blank to estimate"
								/>
							{/if}
							<button type="button" class="rt-thread-composer__meta-button rt-thread-composer__meta-button--strong" onclick={toggleCalc}>
								Remove calculation
							</button>
						</div>
					{/if}

					{#if mode === 'new'}
						<div class="rt-thread-composer__tools" role="toolbar" aria-label="Add to post">
							<button type="button" aria-label="Poll" aria-pressed={!!draft.poll} onclick={togglePoll}>
								<Icon name="poll" size={20} />
							</button>
							<button
								type="button"
								aria-label="Attach a listing"
								aria-pressed={!!draft.listing || panel === 'listing'}
								disabled={!listings.length && !canAddProperty}
								onclick={() => (panel = panel === 'listing' ? '' : 'listing')}
							>
								<Icon name="home" size={20} />
							</button>
							<button type="button" aria-label="Attach a calculation" aria-pressed={!!draft.calc} onclick={toggleCalc}>
								<Icon name="calculator" size={20} />
							</button>
							<button
								type="button"
								aria-label="Market"
								aria-pressed={!!draft.cityLabel.trim() || panel === 'market'}
								onclick={() => (panel = panel === 'market' ? '' : 'market')}
							>
								<Icon name="pin" size={20} />
							</button>
						</div>

						{#if panel === 'market'}
							<div class="rt-thread-composer__panel">
								<Input label="Market (e.g. PHX)" bind:value={draft.cityLabel} />
							</div>
						{:else if panel === 'listing'}
							<ul class="rt-thread-composer__panel rt-thread-composer__listings" aria-label="Your listings">
								{#each listings as listing (listing.id)}
									<li>
										<button type="button" onclick={() => chooseListing(listing)}>
											<span>
												<b>{listing.title ?? listing.specs}</b>
												<span>{listing.specs}</span>
											</span>
											<span class="rt-thread-composer__price">{money(listing.price)}</span>
										</button>
									</li>
								{/each}
								{#if canAddProperty}
									<li>
										<Button variant="outline" size="compact" onclick={() => (panel = 'add-property')}>
											<Icon name="plus" size={16} />Add a property
										</Button>
									</li>
								{/if}
							</ul>
						{:else if panel === 'add-property'}
							<AddPropertyForm
								onlookup={lookupProperty}
								onphoto={uploadPropertyPhoto}
								onsave={addProperty}
								oncancel={() => (panel = 'listing')}
							/>
						{/if}
					{/if}
				</div>
			</div>

			{#if mode === 'new'}
				{#each draft.thread.keys() as i (i)}
					<div class="rt-thread-composer__post">
						<div class="rt-thread-composer__rail">
							<Avatar src={avatarSrc} alt="" size={40} />
							<span class="rt-thread-composer__line"></span>
						</div>
						<div class="rt-thread-composer__main">
							<div class="rt-thread-composer__who">
								<span class="rt-thread-composer__handle">{handle}</span>
								<button
									type="button"
									class="rt-thread-composer__remove rt-thread-composer__remove--inline"
									aria-label="Remove post {i + 2}"
									onclick={() => draft.thread.splice(i, 1)}
								>
									<Icon name="x" size={16} />
								</button>
							</div>
							<label class="rt-thread-composer__hidden" for="rt-thread-{uid}-{i}">Post {i + 2}</label>
							<textarea
								id="rt-thread-{uid}-{i}"
								class="rt-thread-composer__text"
								placeholder="Say more…"
								rows="1"
								bind:value={draft.thread[i]}
								use:grow
							></textarea>
						</div>
					</div>
				{/each}

				{#if draft.thread.length < MAX_THREAD}
					<button
						type="button"
						class="rt-thread-composer__add"
						disabled={!draft.body.trim() || draft.thread.some((t) => !t.trim())}
						onclick={() => draft.thread.push('')}
					>
						<Avatar src={avatarSrc} alt="" size={20} />
						Add to thread
					</button>
				{/if}
			{/if}
		</div>

		{#if error}<p class="rt-thread-composer__error" role="alert">{error}</p>{/if}

		<footer class="rt-thread-composer__footer">
			<button
				type="button"
				class="rt-thread-composer__options-button"
			>
				<Icon name="sliders" size={20} />Post options
			</button>
			<Button variant="primary" size="compact" disabled={!canPost || !pollReady} onclick={submit}>
				{busy ? 'Posting…' : mode === 'edit' ? 'Save' : 'Post'}
			</Button>
		</footer>
	</div>
</dialog>

<style>
	.rt-thread-composer {
		width: min(37.5rem, calc(100vw - 2rem));
		max-height: min(46rem, calc(100dvh - 2rem));
		margin: auto;
		padding: 0;
		border: 0;
		overflow: visible;
		background: transparent;
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.rt-thread-composer::backdrop {
		/* A veil of the screen color: it dims the feed in dark mode and fades it in light,
		   with no new scrim token (rule 05). The sheet's Lift shadow carries the depth. */
		background: color-mix(in srgb, var(--rt-screen) 86%, transparent);
	}

	.rt-thread-composer__sheet {
		display: flex;
		flex-direction: column;
		max-height: min(46rem, calc(100dvh - 2rem));
		overflow: hidden;
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}

	@media (prefers-reduced-motion: no-preference) {
		.rt-thread-composer[open] .rt-thread-composer__sheet {
			animation: rt-thread-composer-in 260ms cubic-bezier(0.2, 0.8, 0.3, 1);
		}
		.rt-thread-composer[open]::backdrop {
			animation: rt-thread-composer-fade 200ms ease-out;
		}
	}
	@keyframes rt-thread-composer-in {
		from {
			opacity: 0;
			transform: translateY(0.75rem) scale(0.98);
		}
	}
	@keyframes rt-thread-composer-fade {
		from {
			opacity: 0;
		}
	}

	.rt-thread-composer__header {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		padding: 1rem 1.5rem;
		border-bottom: 1px solid var(--rt-line);
	}
	.rt-thread-composer__cancel {
		justify-self: start;
		padding: 0.5rem 0;
		border: 0;
		background: none;
		color: var(--rt-ink);
		font: inherit;
		cursor: pointer;
	}
	.rt-thread-composer__title {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
	}

	.rt-thread-composer__body {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		padding: 1.25rem 1.5rem 0.5rem;
	}

	.rt-thread-composer__post {
		display: flex;
		gap: 0.75rem;
	}
	.rt-thread-composer__rail {
		flex: none;
		width: 2.5rem;
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	.rt-thread-composer__line {
		flex: 1;
		width: 2px;
		min-height: 1rem;
		margin: 0.5rem 0;
		background: var(--rt-line);
	}
	.rt-thread-composer__main {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding-bottom: 1rem;
	}

	.rt-thread-composer__who {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.375rem;
		color: var(--rt-ink-2);
	}
	.rt-thread-composer__handle {
		font-weight: 600;
		color: var(--rt-ink);
	}
	.rt-thread-composer__forums {
		display: flex;
		flex-wrap: wrap;
		gap: 0.375rem;
	}
	.rt-thread-composer__chip {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		height: 2rem;
		padding: 0 0.75rem;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink);
		font: inherit;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		cursor: pointer;
	}
	.rt-thread-composer__chip[aria-checked='true'] {
		background: color-mix(in srgb, var(--rt-blue) 10%, transparent);
		color: var(--rt-blue-text);
	}

	.rt-thread-composer__text {
		width: 100%;
		min-height: 1.5rem;
		padding: 0;
		border: 0;
		outline: none;
		resize: none;
		overflow: hidden;
		background: transparent;
		color: var(--rt-ink);
		font: inherit;
	}
	.rt-thread-composer__text::placeholder {
		color: var(--rt-ink-2);
	}
	.rt-thread-composer__count {
		align-self: flex-end;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-thread-composer__count--over {
		color: var(--rt-error);
	}

	.rt-thread-composer__poll {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.rt-thread-composer__option {
		height: 3rem;
		padding: 0 1rem;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font: inherit;
		font-weight: 600;
		text-align: left;
	}
	.rt-thread-composer__option:focus {
		outline: var(--rt-focus-ring);
		outline-offset: 0;
	}
	.rt-thread-composer__option-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.rt-thread-composer__option-row .rt-thread-composer__option {
		flex: 1;
		min-width: 0;
	}
	.rt-thread-composer__option--add {
		border-style: dashed;
		color: var(--rt-ink-2);
		cursor: pointer;
	}
	.rt-thread-composer__poll-meta {
		display: flex;
		justify-content: space-between;
	}
	.rt-thread-composer__meta-button {
		align-self: flex-start;
		padding: 0.25rem 0;
		border: 0;
		background: none;
		color: var(--rt-ink-2);
		font: inherit;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		cursor: pointer;
	}
	.rt-thread-composer__meta-button--strong {
		font-weight: 600;
		color: var(--rt-ink);
	}

	.rt-thread-composer__attached {
		position: relative;
		max-width: 25rem;
	}
	.rt-thread-composer__remove {
		position: absolute;
		top: 0.5rem;
		right: 0.5rem;
		display: grid;
		place-items: center;
		width: 2rem;
		height: 2rem;
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		color: var(--rt-ink);
		box-shadow: var(--rt-shadow-raise);
		cursor: pointer;
	}
	.rt-thread-composer__remove--inline {
		position: static;
		margin-left: auto;
		width: 1.75rem;
		height: 1.75rem;
		background: none;
		box-shadow: none;
		color: var(--rt-ink-2);
	}

	.rt-thread-composer__calc {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		max-width: 25rem;
	}
	.rt-thread-composer__calc-fields {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.5rem;
	}

	.rt-thread-composer__tools {
		display: flex;
		gap: 0.25rem;
		margin-left: -0.5rem;
	}
	.rt-thread-composer__tools button {
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: none;
		color: var(--rt-ink-2);
		cursor: pointer;
	}
	.rt-thread-composer__tools button:hover:not(:disabled) {
		background: var(--rt-wash);
		color: var(--rt-ink);
	}
	.rt-thread-composer__tools button[aria-pressed='true'] {
		color: var(--rt-blue-text);
	}
	.rt-thread-composer__tools button:disabled {
		opacity: var(--rt-disabled-opacity);
		cursor: default;
	}

	.rt-thread-composer__panel {
		margin: 0;
		padding: 0;
	}
	.rt-thread-composer__listings {
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.rt-thread-composer__listings button {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
		width: 100%;
		padding: 0.625rem 0.875rem;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font: inherit;
		text-align: left;
		cursor: pointer;
	}
	.rt-thread-composer__listings button:hover {
		background: var(--rt-wash);
	}
	.rt-thread-composer__listings button > span:first-child {
		display: flex;
		flex-direction: column;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-thread-composer__listings b {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.rt-thread-composer__price {
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	.rt-thread-composer__add {
		display: flex;
		align-items: center;
		gap: 1.375rem;
		padding: 0 0 1rem 0.625rem;
		border: 0;
		background: none;
		color: var(--rt-ink-2);
		font: inherit;
		cursor: pointer;
	}
	.rt-thread-composer__add:disabled {
		opacity: var(--rt-disabled-opacity);
		cursor: default;
	}

	.rt-thread-composer__error {
		margin: 0;
		padding: 0 1.5rem 0.5rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-error);
	}

	.rt-thread-composer__footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.75rem 1.5rem 1.25rem;
	}
	.rt-thread-composer__options-button {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.5rem 0;
		border: 0;
		background: none;
		color: var(--rt-ink);
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}

	.rt-thread-composer__hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
	}

	.rt-thread-composer button:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	@media (max-width: 30rem) {
		.rt-thread-composer__header,
		.rt-thread-composer__body,
		.rt-thread-composer__footer {
			padding-left: 1rem;
			padding-right: 1rem;
		}
		.rt-thread-composer__calc-fields {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
