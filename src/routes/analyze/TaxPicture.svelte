<script>
	import AllocationBar from '#lib/components/AllocationBar/AllocationBar.svelte';

	let { picture } = $props();

	const money = (n) => (n < 0 ? '−$' : '$') + Math.round(Math.abs(n)).toLocaleString('en-US');
</script>

<section class="picture" aria-labelledby="picture-title">
	<div class="picture__keep">
		<h2 id="picture-title">You keep</h2>
		<p>
			<b>{money(picture.takeHome)}</b> a year · <b>{money(picture.monthly)}</b> a month
		</p>
	</div>
	<div class="picture__part">
		<h3>Where your income goes</h3>
		<AllocationBar parts={picture.where} />
	</div>
	{#if picture.ladder.length}
		<div class="picture__part">
			<h3>How your income is taxed, slice by slice</h3>
			<p class="picture__note">
				Each slice of income is taxed at its own rate. Only the top slice pays your top rate.
			</p>
			<AllocationBar parts={picture.ladder} />
		</div>
	{/if}
</section>

<style>
	.picture {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		max-width: var(--rt-width-read);
		margin: 1.5rem auto 0;
		padding: var(--rt-space-5);
		box-sizing: border-box;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1.5px var(--rt-ink);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.picture h2,
	.picture h3 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: var(--rt-title-weight);
	}
	.picture h3 {
		margin-bottom: 0.75rem;
	}
	.picture__keep p {
		margin: 0.25rem 0 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.picture__keep b {
		font-size: var(--rt-title-size);
		color: var(--rt-ink);
	}
	.picture__note {
		margin: -0.5rem 0 0.75rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
</style>
