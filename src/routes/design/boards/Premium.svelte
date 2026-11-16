<script>
	/** Canvas artboard 14 — Plus paywall. Same rows, features and state as the canvas. */
	import PricingModal from '#lib/components/PricingModal/PricingModal.svelte';
	import { loadMembershipPrices, formatPrice } from '#lib/membershipPrices.js';

	let billing = $state('monthly');
	let prices = $state(null);
	$effect(() => {
		loadMembershipPrices().then(
			(p) => (prices = p),
			() => {}
		);
	});
	const price = $derived(formatPrice(billing === 'yearly' ? prices?.yearly : prices?.monthly));

	const rows = [
		{ label: 'Feed, posts and polls', free: true, plus: true },
		{ label: 'Property cards', free: true, plus: true },
		{ label: 'Verified badges', free: true, plus: true },
		{ label: 'Export everything', free: true, plus: true },
		{ label: 'Deal analyzer with sources', free: '3 a month', plus: 'Unlimited' },
		{ label: 'Map layers and compare', free: '1 layer', plus: 'All' },
		{ label: 'Books that match your bank', free: false, plus: true },
		{ label: 'Monthly recap cards', free: false, plus: true }
	];
	const features = [
		{
			icon: 'bank',
			title: 'Books that match your bank',
			subtitle: 'Reconciled to the cent, every month'
		},
		{
			icon: 'chart',
			title: 'Unlimited deal analysis',
			subtitle: 'A source and a date on every number'
		},
		{ icon: 'pin', title: 'Every map layer', subtitle: 'Compare homes, neighborhoods and cities' },
		{ icon: 'trend-up', title: 'Monthly recap cards', subtitle: 'Post your real month in one tap' },
		{
			icon: 'download',
			title: 'Import and export everything',
			subtitle: 'Your data leaves with you, always'
		},
		{
			icon: 'link',
			title: 'Deal rooms on the chain',
			subtitle: 'Verified documents, held money',
			soon: true
		}
	];
</script>

<section class="board">
	<p class="board__no">14 · Plus paywall</p>

	<div class="layout">
		<div class="desktop">
			<span class="note">Desktop · opens over the page</span>
			<div class="backdrop">
				<span class="scrim" aria-hidden="true"></span>
				<PricingModal variant="desktop" bind:billing {price} {rows} />
			</div>
		</div>

		<div class="mobile">
			<span class="note">Mobile · full-screen sheet</span>
			<div class="phone">
				<PricingModal variant="mobile" bind:billing {price} {features} />
			</div>
		</div>
	</div>
</section>

<style>
	.board {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	.board__no,
	.note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.layout {
		display: flex;
		flex-wrap: wrap;
		gap: 4rem;
		align-items: flex-start;
		margin-top: 3rem;
	}
	.desktop {
		flex: 1 1 40rem;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	.mobile {
		flex: none;
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		max-width: 100%;
	}

	/* The dialog over a dimmed page: Wash ground, Ink at 40%. */
	.backdrop {
		position: relative;
		height: 52.75rem;
		overflow: hidden;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 1rem;
		background: var(--rt-wash);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
	}
	.scrim {
		position: absolute;
		inset: 0;
		background: color-mix(in srgb, var(--rt-ink) 40%, transparent);
	}

	.phone {
		width: 24.375rem;
		max-width: 100%;
		height: 52.75rem;
		overflow: hidden;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}
</style>
