<script>
	import Avatar from '../Avatar/Avatar.svelte';
	import Button from '../Button/Button.svelte';
	/**
	 * RealTalk PersonRow — canvas artboard 05 "Profile". An 80px avatar, the name in Title,
	 * a meta line (handle · doors · market), and one action (Follow, in Ink).
	 */
	let {
		avatarSrc = '',
		name = '',
		meta = '',
		actionLabel = 'Follow',
		onaction,
		size = 80
	} = $props();
</script>

<div class="rt-person-row">
	<Avatar src={avatarSrc} seed={name} alt="" {size} />
	<div class="rt-person-row__words">
		<span class="rt-person-row__name">{name}</span>
		{#if meta}<span class="rt-person-row__meta">{meta}</span>{/if}
	</div>
	{#if actionLabel}<Button variant="secondary" onclick={onaction}>{actionLabel}</Button>{/if}
</div>

<style>
	.rt-person-row {
		display: flex;
		align-items: center;
		gap: 1rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.rt-person-row__words {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
	}
	.rt-person-row__name {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-person-row__meta {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
