<script>
	/**
	 * Spouse link — canvas artboard 12. What a partner opens from a shared deal: no account, no
	 * masthead, just the cost in plain English and one way to ask the sender a question. Chromeless
	 * (see the layout). The question opens the phone's Messages app; no number is stored yet, so
	 * it opens a blank text addressed to nobody with the house prefilled.
	 */
	import SpouseLink from '#lib/components/SpouseLink/SpouseLink.svelte';

	let { data } = $props();
	const deal = $derived(data.deal);

	function ask() {
		const body = encodeURIComponent(`About the house you sent: `);
		window.location.href = `sms:${deal.phone}?&body=${body}`;
	}
</script>

<svelte:head>
	<title>{deal.senderName} sent you a house · RealTalk</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<main class="share">
	<div class="share__card">
		<SpouseLink {...deal} onclick={ask} />
	</div>
</main>

<style>
	.share {
		display: flex;
		justify-content: center;
		min-height: 100vh;
		background: var(--rt-screen);
	}
	.share__card {
		width: 100%;
		max-width: 24.375rem;
		min-height: 100vh;
		background: var(--rt-screen);
	}
	@media (min-width: 768px) {
		.share {
			align-items: center;
			padding: var(--rt-space-6);
			box-sizing: border-box;
		}
		.share__card {
			min-height: 0;
			height: 52.75rem;
			max-height: calc(100vh - 4rem);
			overflow: auto;
			border-radius: var(--rt-radius-squircle-40);
			corner-shape: var(--rt-corner-shape);
			box-shadow: var(--rt-shadow-lift);
		}
	}
</style>
