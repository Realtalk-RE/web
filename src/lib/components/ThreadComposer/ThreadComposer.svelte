<script>
	import { MediaQuery } from 'svelte/reactivity';
	import Avatar from '../Avatar/Avatar.svelte';
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';
	import Input from '../Input/Input.svelte';
	import Tag from '../Tag/Tag.svelte';
	import CalcBars from '../CalcBars/CalcBars.svelte';
	import PropertyCard from '../PropertyCard/PropertyCard.svelte';
	import BeforeAfter from '../BeforeAfter/BeforeAfter.svelte';
	import AttachCard from './AttachCard.svelte';
	import AttachPicker from './AttachPicker.svelte';
	import BeforeAfterPhotos from './BeforeAfterPhotos.svelte';
	import MentionMenu from './MentionMenu.svelte';
	import AddPropertyForm from '../AddPropertyForm/AddPropertyForm.svelte';
	import { cashFlow, cashFlowRows, estimateNote, money } from '../Calculator/cashFlow.js';

	let {
		open = $bindable(false),
		mode = 'new',
		title = mode === 'edit' ? 'Edit post' : 'New thread',
		avatarSrc = '',
		handle = '',
		cityLabel = '',
		body = '',
		listings = [],
		calculationPicks = [],
		propertyPicks = [],
		searchPeople = undefined,
		tools = [],
		lookupProperty = undefined,
		createProperty = undefined,
		uploadPropertyPhoto = undefined,
		busy = false,
		error = '',
		maxLength = 2000,
		onsubmit,
		oncancel,
		onsignin
	} = $props();

	const phone = new MediaQuery('max-width: 40rem');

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
	const uid = $props.id();

	let dialog = $state();
	let textField = $state();
	let draft = $state(freshDraft());
	let threadFields = $state([]);
	let tagging = $state(false);
	let panel = $state('');
	let view = $state('');
	let keyboard = $state(0);

	function freshDraft() {
		return {
			cityLabel,
			body,
			poll: null,
			listing: null,
			calc: null,
			result: null,
			photos: null,
			thread: []
		};
	}

	function moveFocusFromCancelToWords() {
		queueMicrotask(() => {
			textField?.focus();
			textField?.setSelectionRange(draft.body.length, draft.body.length);
		});
	}

	$effect(() => {
		if (!dialog) return;
		if (open && !dialog.open) {
			draft = freshDraft();
			panel = '';
			view = '';
			if (mode === 'new') {
				const firstUsableTool = tools.find(
					(t) => t !== 'listing' || listings.length || canAddProperty
				);
				if (firstUsableTool === 'poll') togglePoll();
				else if (phone.current) view = firstUsableTool ?? '';
				else if (firstUsableTool === 'calc') toggleCalc();
				else if (firstUsableTool === 'listing') panel = 'listing';
			}
			dialog.showModal();
			if (phone.current && mode === 'new' && !body) dialog.focus();
			else moveFocusFromCancelToWords();
		} else if (!open && dialog.open) {
			dialog.close();
		}
	});

	$effect(() => {
		const screen = window.visualViewport;
		if (!open || !phone.current || !screen) return;
		const measure = () => (keyboard = Math.max(0, window.innerHeight - screen.height));
		measure();
		screen.addEventListener('resize', measure);
		return () => {
			screen.removeEventListener('resize', measure);
			keyboard = 0;
		};
	});

	const attached = $derived(
		!!(draft.poll || draft.listing || draft.calc || draft.result || draft.photos)
	);
	const shownView = $derived(view || (draft.poll ? 'poll' : attached ? '' : 'all'));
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
					!!draft.result ||
					!!draft.photos ||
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
		event.preventDefault();
		if (!tagging) cancel();
	}

	function grow(node) {
		const fit = () => {
			node.style.height = 'auto';
			node.style.minHeight = '0';
			node.style.height = `${node.scrollHeight}px`;
			node.style.minHeight = '';
		};
		fit();
		node.addEventListener('input', fit);
		return { destroy: () => node.removeEventListener('input', fit) };
	}

	function attach(kind, value) {
		for (const other of ['poll', 'listing', 'calc', 'result', 'photos']) draft[other] = null;
		draft[kind] = value;
		panel = '';
		view = '';
	}

	function togglePoll() {
		attach('poll', draft.poll ? null : { options: ['Yes', 'No'], hours: 24 });
	}
	function cycleDuration() {
		const next = POLL_DURATIONS.indexOf(draft.poll.hours) + 1;
		draft.poll.hours = POLL_DURATIONS[next % POLL_DURATIONS.length];
	}
	function durationLabel(hours) {
		return hours < 24 ? `${hours}h` : hours === 24 ? '24h' : `${hours / 24}d`;
	}

	function toggleCalc() {
		attach(
			'calc',
			draft.calc ? null : { price: '', down: '25', rate: '6.75', rent: '', tax: '', ins: '' }
		);
	}

	function togglePhotos() {
		if (draft.photos) attach('photos', null);
		else panel = panel === 'photos' ? '' : 'photos';
	}

	function changeView(next) {
		if (next !== 'poll') view = next;
		else if (!draft.poll) togglePoll();
	}

	function pick(item) {
		if (item.kind === 'property') chooseListing(item.listing);
		else attach('result', item);
	}
	const canAddProperty = $derived(!!lookupProperty && !!createProperty);

	async function addProperty(fields) {
		chooseListing(await createProperty(fields));
	}

	function chooseListing(listing) {
		attach('listing', listing);
	}

	function submit() {
		if (!canPost || !pollReady) return;
		const embed = draft.listing
			? { kind: 'property', listing: draft.listing }
			: draft.calc
				? { kind: 'calculation', calculation: { ...draft.calc } }
				: draft.result
					? { kind: 'calculation', calculation: { ...draft.result.calculation } }
					: draft.photos
						? { kind: 'before_after', ...draft.photos }
						: null;
		onsubmit?.({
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

{#snippet postButton()}
	<div class="rt-thread-composer__post-button">
		<Button
			variant={canPost && pollReady ? 'primary' : 'tertiary'}
			shape="pill"
			disabled={!canPost || !pollReady}
			onclick={submit}
		>
			{busy ? 'Posting…' : mode === 'edit' ? 'Save' : 'Post'}
		</Button>
	</div>
{/snippet}

<dialog
	bind:this={dialog}
	class="rt-thread-composer"
	class:rt-thread-composer--attached={attached}
	class:rt-thread-composer--tagging={tagging}
	tabindex="-1"
	style:--keyboard="{keyboard}px"
	aria-labelledby="rt-thread-composer-title-{uid}"
	oncancel={handleCancelEvent}
	onclick={(event) => event.target === dialog && cancel()}
	{onkeydown}
>
	<div class="rt-thread-composer__sheet">
		<header class="rt-thread-composer__header">
			<button
				type="button"
				class="rt-thread-composer__cancel"
				aria-label="Cancel"
				title="Cancel"
				onclick={cancel}
			>
				<Icon name="x" size={20} />
			</button>
			<h2 id="rt-thread-composer-title-{uid}" class="rt-thread-composer__hidden">{title}</h2>
			{#if phone.current}{@render postButton()}{/if}
		</header>

		<div class="rt-thread-composer__body">
			<div class="rt-thread-composer__post">
				<div class="rt-thread-composer__rail">
					<Avatar src={avatarSrc} seed={handle} alt="" size={40} />
					{#if draft.thread.length}<span class="rt-thread-composer__line"></span>{/if}
				</div>

				<div class="rt-thread-composer__main">
					<label class="rt-thread-composer__hidden" for="rt-thread-composer-text-{uid}">
						{mode === 'edit' ? 'Edit your post' : 'Write a post'}
					</label>
					<textarea
						id="rt-thread-composer-text-{uid}"
						class="rt-thread-composer__text rt-thread-composer__text--lead"
						placeholder="Something on your mind?"
						rows="1"
						bind:value={draft.body}
						bind:this={textField}
						use:grow
					></textarea>
					{#if searchPeople}
						<MentionMenu field={textField} search={searchPeople} bind:open={tagging} />
					{/if}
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
									Remove vote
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

					{#if draft.result}
						<div class="rt-thread-composer__attached rt-thread-composer__attached--small">
							<AttachCard item={draft.result} />
							<button type="button" class="rt-thread-composer__remove" aria-label="Remove calculation" onclick={() => (draft.result = null)}>
								<Icon name="x" size={16} />
							</button>
						</div>
					{/if}

					{#if draft.photos}
						<div class="rt-thread-composer__attached">
							<BeforeAfter before={draft.photos.before} after={draft.photos.after} />
							<button type="button" class="rt-thread-composer__remove rt-thread-composer__remove--low" aria-label="Remove photos" onclick={() => (draft.photos = null)}>
								<Icon name="x" size={16} />
							</button>
						</div>
					{/if}

					{#if mode === 'new'}
						{#if panel === 'listing'}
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
						{:else if panel === 'photos'}
							<div class="rt-thread-composer__photos">
								<BeforeAfterPhotos
									upload={uploadPropertyPhoto}
									onsignin={() => onsignin?.(draft.body)}
									ondone={(photos) => attach('photos', photos)}
								/>
							</div>
						{:else if panel === 'add-property'}
							<AddPropertyForm
								requireZillow
								onlookup={lookupProperty}
								onsave={addProperty}
								onuploadphoto={uploadPropertyPhoto}
								cancelLabel={phone.current ? 'Back' : undefined}
								oncancel={() => (panel = phone.current ? '' : 'listing')}
							/>
						{/if}
					{/if}
					{#if mode === 'new' && draft.cityLabel.trim()}
						<div class="rt-thread-composer__city">
							<Tag kind="city" size="plain" label={draft.cityLabel.trim()} />
						</div>
					{/if}
				</div>
			</div>

			{#if mode === 'new'}
				{#each draft.thread.keys() as i (i)}
					<div class="rt-thread-composer__post">
						<div class="rt-thread-composer__rail">
							<Avatar src={avatarSrc} seed={handle} alt="" size={40} />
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
								bind:this={threadFields[i]}
								use:grow
							></textarea>
							{#if searchPeople}
								<MentionMenu field={threadFields[i]} search={searchPeople} />
							{/if}
						</div>
					</div>
				{/each}

				{#if draft.body.trim() && draft.thread.length < MAX_THREAD}
					<button
						type="button"
						class="rt-thread-composer__add"
						disabled={draft.thread.some((t) => !t.trim())}
						onclick={() => draft.thread.push('')}
					>
						<Avatar src={avatarSrc} seed={handle} alt="" size={20} />
						Add to thread
					</button>
				{/if}

				{#if phone.current && panel !== 'add-property'}
					<AttachPicker
						view={shownView}
						calculations={calculationPicks}
						properties={propertyPicks}
						uploadPhoto={uploadPropertyPhoto}
						onview={changeView}
						onpick={pick}
						onphotos={(photos) => attach('photos', photos)}
						onnewcalculation={toggleCalc}
						onnewproperty={canAddProperty ? () => (panel = 'add-property') : undefined}
						onsignin={() => onsignin?.(draft.body)}
					/>
				{/if}
			{/if}
		</div>

		{#if error}<p class="rt-thread-composer__error" role="alert">{error}</p>{/if}

		{#if !phone.current}
		<footer class="rt-thread-composer__footer">
			{#if mode === 'new'}
				<div class="rt-thread-composer__tools" role="toolbar" aria-label="Add to post">
					<button
						type="button"
						aria-pressed={!!draft.listing || panel === 'listing'}
						disabled={!listings.length && !canAddProperty}
						onclick={() => (panel = panel === 'listing' ? '' : 'listing')}
					>
						<Icon name="home" size={20} />Property
					</button>
					<button type="button" aria-pressed={!!draft.calc} onclick={toggleCalc}>
						<Icon name="calculator" size={20} />Calculation
					</button>
					<button type="button" aria-pressed={!!draft.photos || panel === 'photos'} onclick={togglePhotos}>
						<Icon name="photo" size={20} />Before and after
					</button>
					<button type="button" aria-pressed={!!draft.poll} onclick={togglePoll}>
						<Icon name="thumbs-up" size={20} />Vote
					</button>
				</div>
			{/if}
			{@render postButton()}
		</footer>
		{/if}
	</div>
</dialog>

<style>
	.rt-thread-composer {
		width: min(40rem, calc(100vw - 2rem));
		max-height: min(46rem, calc(100dvh - 2 * var(--rt-space-8)));
		margin: var(--rt-space-8) auto auto;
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
		background: color-mix(in srgb, black 40%, transparent);
	}

	.rt-thread-composer__sheet {
		display: flex;
		flex-direction: column;
		max-height: min(46rem, calc(100dvh - 2 * var(--rt-space-8)));
		overflow: hidden;
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}

	@media (prefers-reduced-motion: no-preference) {
		.rt-thread-composer[open] .rt-thread-composer__sheet {
			animation: rt-thread-composer-in var(--rt-motion) var(--rt-motion-ease);
		}
		.rt-thread-composer[open]::backdrop {
			animation: rt-thread-composer-fade var(--rt-motion) ease-out;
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
		display: flex;
		padding: var(--rt-space-4) var(--rt-space-5) var(--rt-space-2);
	}
	.rt-thread-composer__cancel {
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		margin-left: calc(-1 * var(--rt-space-2));
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: none;
		color: var(--rt-ink);
		cursor: pointer;
	}

	.rt-thread-composer__body {
		display: flex;
		flex-direction: column;
		flex: 1;
		min-height: 0;
		overflow-x: hidden;
		overflow-y: auto;
		padding: var(--rt-space-2) var(--rt-space-5);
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
		gap: var(--rt-space-2);
		color: var(--rt-ink-2);
	}
	.rt-thread-composer__handle {
		font-weight: 600;
		color: var(--rt-ink);
	}
	.rt-thread-composer__who:empty {
		display: none;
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
	.rt-thread-composer__text--lead {
		min-height: 6rem;
		padding-top: var(--rt-space-2);
		font-size: var(--rt-paragraph-large-size);
		line-height: var(--rt-paragraph-large-line);
	}
	.rt-thread-composer--tagging .rt-thread-composer__text--lead {
		flex: none;
		min-height: 2.5rem;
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
	.rt-thread-composer__attached--small {
		max-width: 14rem;
	}
	.rt-thread-composer__attached--small :global(.rt-attach-card__head) {
		padding-right: var(--rt-space-6);
	}
	.rt-thread-composer__remove--low {
		top: auto;
		bottom: 0.5rem;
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
		flex-wrap: wrap;
		gap: var(--rt-space-1);
		margin-left: calc(-1 * var(--rt-space-3));
	}
	.rt-thread-composer__tools button {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		height: 2.5rem;
		padding: 0 var(--rt-space-3);
		border: 0;
		border-radius: var(--rt-radius-button);
		background: none;
		color: var(--rt-ink-2);
		font: inherit;
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		font-weight: 600;
		cursor: pointer;
	}
	@media (hover: hover) {
		.rt-thread-composer__tools button:hover:not(:disabled) {
			background: var(--rt-wash);
			color: var(--rt-ink);
		}
	}
	.rt-thread-composer__tools button[aria-pressed='true'] {
		background: var(--rt-wash);
		color: var(--rt-ink);
	}
	.rt-thread-composer__tools button:disabled {
		opacity: var(--rt-disabled-opacity);
		cursor: default;
	}

	.rt-thread-composer__panel {
		margin: 0;
		padding: 0;
	}
	.rt-thread-composer__photos {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		max-width: 25rem;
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
		padding: var(--rt-space-3) var(--rt-space-4);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font: inherit;
		text-align: left;
		cursor: pointer;
	}
	@media (hover: hover) {
		.rt-thread-composer__listings button:hover {
			background: var(--rt-wash);
		}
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
		align-self: flex-start;
		gap: var(--rt-space-5);
		margin-bottom: var(--rt-space-3);
		padding: var(--rt-space-2) var(--rt-space-4) var(--rt-space-2) var(--rt-space-3);
		border: 0;
		border-radius: var(--rt-radius-pill);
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
		align-items: flex-end;
		justify-content: space-between;
		gap: var(--rt-space-3);
		margin-inline: var(--rt-space-4);
		padding: var(--rt-space-3) var(--rt-space-2) var(--rt-space-4);
		border-top: 1px solid var(--rt-line);
	}
	.rt-thread-composer__post-button {
		flex: none;
		margin-left: auto;
	}
	.rt-thread-composer__post-button :global(.rt-button:disabled) {
		opacity: 1;
		color: var(--rt-ink-2);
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
		.rt-thread-composer__body {
			padding-left: 1rem;
			padding-right: 1rem;
		}
		.rt-thread-composer__calc-fields {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	@media (max-width: 40rem) {
		dialog.rt-thread-composer {
			width: 100%;
			max-width: none;
			height: calc(100dvh - var(--rt-space-3));
			max-height: none;
			margin: var(--rt-space-3) 0 0;
			outline: none;
		}
		dialog.rt-thread-composer .rt-thread-composer__sheet {
			height: 100%;
			max-height: none;
			border-radius: var(--rt-radius-squircle-40) var(--rt-radius-squircle-40) 0 0;
		}
		:global(html:has(dialog.rt-thread-composer[open])) {
			overflow-y: hidden;
		}
		.rt-thread-composer__header {
			align-items: center;
			padding-block: var(--rt-space-3) var(--rt-space-2);
		}
		.rt-thread-composer__body {
			overscroll-behavior: contain;
			padding-bottom: calc(var(--keyboard, 0px) + env(safe-area-inset-bottom));
		}
		.rt-thread-composer__text--lead {
			min-height: 4.5rem;
		}
		.rt-thread-composer--tagging .rt-thread-composer__text--lead,
		.rt-thread-composer--attached .rt-thread-composer__text--lead {
			flex: none;
			min-height: 2.5rem;
		}
		.rt-thread-composer--attached .rt-thread-composer__post:last-of-type .rt-thread-composer__main {
			padding-bottom: var(--rt-space-6);
		}
		dialog.rt-thread-composer[open],
		dialog.rt-thread-composer[open] .rt-thread-composer__sheet {
			animation: none;
		}
	}
	@media (max-width: 40rem) and (prefers-reduced-motion: no-preference) {
		dialog.rt-thread-composer {
			translate: 0 100%;
			transition:
				translate var(--rt-motion) ease-in,
				overlay var(--rt-motion) allow-discrete,
				display var(--rt-motion) allow-discrete;
		}
		dialog.rt-thread-composer[open] {
			translate: 0 0;
			transition-duration: var(--rt-motion-slow);
			transition-timing-function: var(--rt-motion-ease-out);
		}
		@starting-style {
			dialog.rt-thread-composer[open] {
				translate: 0 100%;
			}
		}
	}
</style>
