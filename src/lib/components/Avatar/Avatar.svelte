<script>
	import Icon from '../Icon/Icon.svelte';
	import {
		defaultAvatarByIndex,
		defaultAvatarIndex,
		defaultAvatarIndexFromSrc,
		defaultAvatarPhoto,
		isPlaceholderPhoto
	} from './defaultAvatar.js';

	let { src = '', alt = '', size = 40, initials = '', seed = '', stock = true } = $props();

	let failed = $state({});

	const chosenIndex = $derived(defaultAvatarIndexFromSrc(src));
	const index = $derived(chosenIndex ?? defaultAvatarIndex(seed || alt || initials));
	const ownPhoto = $derived(
		src && !failed[src] && chosenIndex === null && !isPlaceholderPhoto(src) ? src : ''
	);
	const isSomeone = $derived(chosenIndex !== null || !!(seed || alt || initials));
	const showsInitials = $derived(!ownPhoto && !!initials && chosenIndex === null);
	const stockPhoto = $derived(defaultAvatarPhoto(index, size));
	const photo = $derived(
		ownPhoto || (!stock || !isSomeone || showsInitials || failed[stockPhoto] ? '' : stockPhoto)
	);
	const generated = $derived(defaultAvatarByIndex(index));
</script>

<span class="rt-avatar" style:width="{size}px" style:height="{size}px">
	{#if photo}
		<img src={photo} {alt} width={size} height={size} onerror={() => (failed[photo] = true)} />
	{:else if showsInitials}
		<span
			class="rt-avatar__initials"
			style:font-size="{Math.round(size / 3)}px"
			role={alt ? 'img' : undefined}
			aria-label={alt || undefined}
			aria-hidden={alt ? undefined : 'true'}>{initials}</span
		>
	{:else}
		<span
			class="rt-avatar__generated"
			style:background={generated.background}
			style:color={generated.glyph}
			role={alt ? 'img' : undefined}
			aria-label={alt || undefined}
			aria-hidden={alt ? undefined : 'true'}
		>
			<Icon name={generated.icon} weight={generated.weight} size={Math.round(size * 0.5)} />
		</span>
	{/if}
</span>

<style>
	.rt-avatar {
		display: inline-block;
		border-radius: 50%;
		overflow: hidden;
		background: var(--rt-wash);
		flex-shrink: 0;
	}

	.rt-avatar img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.rt-avatar__initials {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		height: 100%;
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-weight: 600;
		letter-spacing: 0;
	}

	.rt-avatar__generated {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 100%;
		height: 100%;
	}
</style>
