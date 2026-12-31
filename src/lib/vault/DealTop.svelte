<script>
	import Icon from '#lib/components/Icon/Icon.svelte';

	let {
		address = '',
		image = '',
		strategy = '',
		emptyPhoto = 'Add a photo',
		small = false
	} = $props();

	let broken = $state(false);
</script>

<span class="top" class:top--small={small}>
	{#if image && !broken}
		<img src={image} alt={small ? '' : `Photo of ${address}`} onerror={() => (broken = true)} />
	{:else}
		<span class="top__empty"
			>{#if !small}<Icon name="photo" size={28} />{/if}
			{emptyPhoto}</span
		>
	{/if}
	<span class="top__head">
		<b class="top__address">{address || 'This property'}</b>
		{#if strategy}<span class="top__strategy">{strategy}</span>{/if}
	</span>
</span>

<style>
	.top {
		position: relative;
		display: block;
		overflow: hidden;
		aspect-ratio: 16 / 10;
		background: var(--rt-wash);
	}
	.top img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.top__empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--rt-space-2);
		height: 100%;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.top__head {
		position: absolute;
		inset: 0 0 auto;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		padding: var(--rt-space-3) var(--rt-space-4) var(--rt-space-7);
		background: linear-gradient(color-mix(in srgb, var(--rt-ink) 70%, transparent), transparent);
		color: var(--rt-paper);
	}
	.top__address {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
	}
	.top__strategy {
		color: color-mix(in srgb, var(--rt-paper) 85%, transparent);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.top--small {
		border-radius: var(--rt-radius-well);
	}
	.top--small .top__head {
		gap: 0;
		padding: var(--rt-space-2) var(--rt-space-3) var(--rt-space-5);
	}
	.top--small .top__address {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.top--small .top__empty {
		justify-content: flex-end;
		gap: 0;
		padding-bottom: var(--rt-space-2);
		box-sizing: border-box;
	}
</style>
