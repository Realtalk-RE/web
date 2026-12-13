<script>
	import Icon from '../Icon/Icon.svelte';
	import {
		defaultAvatar,
		defaultAvatarByIndex,
		defaultAvatarIndexFromSrc,
		isPlaceholderPhoto
	} from './defaultAvatar.js';

	let { src = '', alt = '', size = 40, initials = '', seed = '' } = $props();

	let failedSrc = $state('');

	const chosenIndex = $derived(defaultAvatarIndexFromSrc(src));
	const photo = $derived(
		src && src !== failedSrc && chosenIndex === null && !isPlaceholderPhoto(src) ? src : ''
	);
	const generated = $derived(
		chosenIndex === null
			? defaultAvatar(seed || alt || initials)
			: defaultAvatarByIndex(chosenIndex)
	);
</script>

<span class="rt-avatar" style:width="{size}px" style:height="{size}px">
	{#if photo}
		<img src={photo} {alt} width={size} height={size} onerror={() => (failedSrc = src)} />
	{:else if initials && chosenIndex === null}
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
