<script>
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';

	let {
		open = $bindable(false),
		subject = '',
		figure = '',
		up = false,
		forumName = '',
		plain = '',
		note = $bindable(''),
		busy = false,
		error = '',
		onpost,
		onpdf,
		onlink,
		ondone
	} = $props();

	let dialog = $state();
	let view = $state('menu');

	const forumLabel = $derived(forumName ? `Post to the ${forumName} forum` : 'Post to the forum');
	const options = $derived(
		[
			onpost && {
				id: 'post',
				icon: 'chat',
				title: forumLabel,
				note: 'Members check your math. Sources go with it.',
				main: true
			},
			plain && {
				id: 'send',
				icon: 'send',
				title: 'Send a plain-English version',
				note: 'For a partner or spouse. No jargon.'
			},
			{ id: 'pdf', icon: 'download', title: 'Save as PDF', note: 'For your lender or your files.' },
			{ id: 'link', icon: 'link', title: 'Copy link', note: 'Anyone with the link sees this receipt.' }
		].filter(Boolean)
	);
	const heading = $derived(
		view === 'post'
			? 'Post to the forum'
			: view === 'send'
				? 'Send it in plain English'
				: 'What do you want to do with it?'
	);

	$effect(() => {
		if (!dialog) return;
		if (open && !dialog.open) {
			view = 'menu';
			dialog.showModal();
		} else if (!open && dialog.open) dialog.close();
	});

	function finish(message) {
		open = false;
		ondone?.(message);
	}

	async function pick(id) {
		if (id === 'post' || id === 'send') {
			view = id;
			return;
		}
		if (id === 'pdf') {
			open = false;
			await onpdf?.();
			ondone?.('Saved as PDF. Check your downloads.');
			return;
		}
		await onlink?.();
		finish('Link copied. Anyone with it can see this receipt.');
	}

	async function post() {
		if ((await onpost?.(note)) === false) return;
		finish(forumName ? `Posted to the ${forumName} forum.` : 'Posted to the forum.');
	}

	function hand(url, message) {
		window.location.href = url;
		finish(message);
	}

	const encoded = $derived(encodeURIComponent(plain));
	const subjectLine = $derived(encodeURIComponent(subject ? `${subject}: the numbers` : 'The numbers'));
</script>

<dialog
	bind:this={dialog}
	class="rt-calc-share"
	aria-label="Share this receipt"
	onclose={() => (open = false)}
	onclick={(event) => {
		if (event.target === dialog) open = false;
	}}
>
	<div class="rt-calc-share__panel">
		<div class="rt-calc-share__head">
			{#if view !== 'menu'}
				<Button
					variant="ghost"
					size="compact"
					shape="circle"
					aria-label="Back"
					onclick={() => (view = 'menu')}
				>
					<Icon name="arrow-left" size={20} />
				</Button>
			{/if}
			<span class="rt-calc-share__title">
				<h2>{heading}</h2>
				{#if subject || figure}
					<span class="rt-calc-share__meta"
						>{subject}{#if subject && figure}{' · '}{/if}{#if figure}<b
								class:rt-calc-share__up={up}>{figure}</b
							>{/if}</span
					>
				{/if}
			</span>
			<Button
				variant="ghost"
				size="compact"
				shape="circle"
				aria-label="Close"
				onclick={() => (open = false)}
			>
				<Icon name="x" size={20} />
			</Button>
		</div>

		{#if view === 'menu'}
			<div class="rt-calc-share__options">
				{#each options as option (option.id)}
					<button
						type="button"
						class="rt-calc-share__option"
						class:rt-calc-share__option--main={option.main}
						onclick={() => pick(option.id)}
					>
						<span class="rt-calc-share__badge"><Icon name={option.icon} size={22} /></span>
						<span class="rt-calc-share__words">
							<b>{option.title}</b>
							<span class="rt-calc-share__meta">{option.note}</span>
						</span>
						<Icon name="chevron-right" size={20} />
					</button>
				{/each}
			</div>
		{:else if view === 'post'}
			<div class="rt-calc-share__body">
				<label class="rt-calc-share__label" for="rt-calc-share-note">Add a note</label>
				<textarea
					id="rt-calc-share-note"
					class="rt-calc-share__note"
					rows="3"
					placeholder="What do you want members to check?"
					bind:value={note}
				></textarea>
				<span class="rt-calc-share__meta"
					>The full receipt and its sources go with your post. Estimated lines stay marked.</span
				>
				{#if error}<span class="rt-calc-share__error" role="alert">{error}</span>{/if}
				<Button variant="primary" size="large" disabled={busy} onclick={post}>{forumLabel}</Button>
			</div>
		{:else}
			<div class="rt-calc-share__body">
				<span class="rt-calc-share__label">Here’s what they’ll read</span>
				<p class="rt-calc-share__plain">{plain}</p>
				<div class="rt-calc-share__pair">
					<Button
						variant="secondary"
						onclick={() => hand(`sms:?&body=${encoded}`, 'Opened Messages with your summary.')}
						>Text it</Button
					>
					<Button
						variant="outline"
						onclick={() =>
							hand(`mailto:?subject=${subjectLine}&body=${encoded}`, 'Opened email with your summary.')}
						>Email it</Button
					>
				</div>
			</div>
		{/if}
	</div>
</dialog>

<style>
	.rt-calc-share {
		width: min(35rem, calc(100vw - 2rem));
		max-width: none;
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		color: var(--rt-ink);
	}
	.rt-calc-share::backdrop {
		background: color-mix(in srgb, var(--rt-ink) 22%, transparent);
	}
	:global([data-theme='dark']) .rt-calc-share::backdrop {
		background: color-mix(in srgb, var(--rt-screen) 72%, transparent);
	}
	@media (prefers-color-scheme: dark) {
		:global(:root:not([data-theme='light'])) .rt-calc-share::backdrop {
			background: color-mix(in srgb, var(--rt-screen) 72%, transparent);
		}
	}

	.rt-calc-share__panel {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		padding: var(--rt-space-6);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}

	.rt-calc-share__head {
		display: flex;
		align-items: flex-start;
		gap: 0.5rem;
	}
	.rt-calc-share__title {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.rt-calc-share__title h2 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-calc-share__meta {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-calc-share__meta b {
		font-weight: 600;
		color: var(--rt-ink);
	}
	.rt-calc-share__meta b.rt-calc-share__up {
		color: var(--rt-up);
	}

	.rt-calc-share__options {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.rt-calc-share__option {
		display: flex;
		align-items: center;
		gap: var(--rt-space-4);
		width: 100%;
		padding: var(--rt-space-4) 1rem;
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		color: var(--rt-ink);
		font: inherit;
		text-align: left;
		cursor: pointer;
		transition: background-color var(--rt-motion-press) ease-out;
	}
	@media (hover: hover) {
		.rt-calc-share__option:hover {
			background: color-mix(in srgb, var(--rt-ink) 8%, var(--rt-wash));
		}
	}
	.rt-calc-share__option:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-calc-share__option--main {
		background: color-mix(in srgb, var(--rt-blue) 10%, transparent);
		color: var(--rt-blue-text);
	}
	@media (hover: hover) {
		.rt-calc-share__option--main:hover {
			background: color-mix(in srgb, var(--rt-blue) 16%, transparent);
		}
	}
	.rt-calc-share__badge {
		flex: none;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 2.75rem;
		height: 2.75rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
	}
	.rt-calc-share__words {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.rt-calc-share__words b {
		font-weight: 600;
	}

	.rt-calc-share__body {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.rt-calc-share__label {
		font-weight: 600;
	}
	.rt-calc-share__note {
		box-sizing: border-box;
		width: 100%;
		padding: var(--rt-space-4) 1rem;
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		outline: none;
		resize: vertical;
		font: inherit;
		color: var(--rt-ink);
	}
	.rt-calc-share__note::placeholder {
		color: var(--rt-ink-2);
	}
	.rt-calc-share__note:focus-visible {
		box-shadow: inset 0 0 0 2px var(--rt-blue);
	}
	.rt-calc-share__plain {
		margin: 0;
		padding: 1rem var(--rt-space-5);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}
	.rt-calc-share__error {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-error);
	}
	.rt-calc-share__pair {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.5rem;
	}

	@media (prefers-reduced-motion: reduce) {
		.rt-calc-share__option {
			transition: none;
		}
	}
</style>
