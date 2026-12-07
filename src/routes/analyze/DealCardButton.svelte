<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { drawDealCard } from '#lib/calculators/dealCard.js';

	/** "Share as image": a deal card of this result for social posts and texts. */
	let { calculator, values } = $props();

	let busy = $state(false);
	let error = $state('');

	async function share() {
		busy = true;
		error = '';
		try {
			const summary = calculator.run(values);
			const blob = await drawDealCard({
				calculator,
				values,
				summary,
				origin: window.location.origin
			});
			const name = `${calculator.id}-deal.png`;
			const file = new File([blob], name, { type: 'image/png' });
			if (navigator.canShare?.({ files: [file] })) {
				await navigator.share({ files: [file], title: `${calculator.name} on RealTalk` });
				return;
			}
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = name;
			a.click();
			setTimeout(() => URL.revokeObjectURL(url), 1000);
		} catch (err) {
			if (err?.name !== 'AbortError') error = 'We couldn’t make the image. Try again.';
		} finally {
			busy = false;
		}
	}
</script>

<div class="card-share">
	<Button variant="outline" size="compact" disabled={busy} onclick={share}>
		<Icon name="photo" size={18} />
		{busy ? 'Making your image…' : 'Share as image'}
	</Button>
	{#if error}<p class="card-share__error" role="alert">{error}</p>{/if}
</div>

<style>
	.card-share {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.25rem;
	}
	.card-share :global(.rt-button) {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
	}
	.card-share__error {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-error);
	}
</style>
