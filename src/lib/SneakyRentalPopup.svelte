<script>
	import { page } from '$app/state';
	import Book from '#lib/components/Book/Book.svelte';
	import EditSheet from '#lib/components/EditSheet/EditSheet.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import { featureOn } from '#lib/features.js';
	import { viewportVariant } from '#lib/viewport.svelte.js';

	const SITE = 'https://sneakyrental.com';
	const SEEN_KEY = 'rt-sneaky-preorder-seen';
	const QUIET_DAYS = 14;
	const DELAY_MS = 20000;
	const SKIP = /^\/(ask|auth|welcome|billing|membership|start|beta)(\/|$)/;

	let { held = false } = $props();

	const viewport = viewportVariant();

	let open = $state(false);
	let email = $state('');
	let saving = $state(false);
	let error = $state('');

	const collect = featureOn('sneakyPreorder');
	const valid = $derived(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()));

	function seenRecently() {
		try {
			const at = Number(localStorage.getItem(SEEN_KEY) ?? 0);
			return Date.now() - at < QUIET_DAYS * 86400000;
		} catch {
			return false;
		}
	}

	function markSeen() {
		try {
			localStorage.setItem(SEEN_KEY, String(Date.now()));
		} catch {
			return;
		}
	}

	$effect(() => {
		if (seenRecently()) return;
		const timer = setTimeout(() => {
			if (!SKIP.test(page.url.pathname)) open = true;
		}, DELAY_MS);
		return () => clearTimeout(timer);
	});

	function close() {
		open = false;
		markSeen();
	}

	function goToSite() {
		markSeen();
		window.location.href = `${SITE}/?utm_source=realtalkrealestate&utm_medium=popup&utm_campaign=preorder`;
	}

	async function save() {
		if (!collect) {
			goToSite();
			return;
		}
		if (!valid) {
			error = 'Enter your email.';
			return;
		}
		saving = true;
		error = '';
		try {
			const res = await fetch('/api/v1/leads/sneaky-rental', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ email: email.trim(), source: 'rtre-popup' })
			});
			if (!res.ok) throw new Error();
			goToSite();
		} catch {
			error = 'We couldn’t save that. Try again.';
			saving = false;
		}
	}
</script>

<EditSheet
	open={open && !held}
	title="Pre-order The Sneaky Rental Strategy"
	variant={viewport.variant}
	{saving}
	{error}
	saveLabel="Pre-order now"
	onclose={close}
	onsave={save}
>
	{#snippet art()}
		<Book title="The Sneaky Rental Strategy" author="David Greene" />
	{/snippet}
	<div class="sneaky">
		<p class="sneaky__lead">
			David Greene’s new book: house hack your way to a new rental every year with low money down.
		</p>
		<p class="sneaky__note">
			Get on the pre-order list to hear first when it’s out, plus the pre-order bonuses at
			SneakyRental.com.
		</p>
		{#if collect}
			<Input label="Email" inputmode="email" bind:value={email} />
		{/if}
	</div>
</EditSheet>

<style>
	.sneaky {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.sneaky__lead,
	.sneaky__note {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.sneaky__lead {
		font-weight: var(--rt-title-weight);
	}
	.sneaky__note {
		color: var(--rt-ink-2);
	}
</style>
