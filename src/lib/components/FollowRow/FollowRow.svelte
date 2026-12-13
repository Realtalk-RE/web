<script>
	import Avatar from '../Avatar/Avatar.svelte';
	import Logo from '../Logo/Logo.svelte';
	let {
		name = '',
		handle = '',
		bio = '',
		avatarSrc = '',
		staff = false,
		following = false,
		followable = true,
		href = '',
		onfollow
	} = $props();
</script>

<div class="rt-follow-row">
	{#if staff}
		<span class="rt-follow-row__mark" aria-hidden="true"><Logo kind="mark" size={41} /></span>
	{:else}
		<Avatar src={avatarSrc} seed={handle || name} alt="" size={44} />
	{/if}
	<span class="rt-follow-row__words">
		{#if href}<a class="rt-follow-row__name" {href}>{name}</a>{:else}<b>{name}</b>{/if}
		{#if handle}<span class="rt-follow-row__handle">{handle}</span>{/if}
		{#if bio}<span class="rt-follow-row__bio">{bio}</span>{/if}
	</span>
	{#if followable}<button
		type="button"
		class="rt-follow-row__toggle"
		aria-pressed={following}
		aria-label="{following ? 'Following' : 'Follow'} {name}"
		onclick={() => onfollow?.()}>{following ? 'Following' : 'Follow'}</button
	>{/if}
</div>

<style>
	.rt-follow-row {
		position: relative;
		display: flex;
		gap: 0.75rem;
		padding: 0.75rem 1.25rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink);
	}

	.rt-follow-row__mark {
		flex: none;
		width: 2.75rem;
		height: 2.75rem;
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--rt-ink);
	}

	.rt-follow-row__words {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.rt-follow-row__words b,
	.rt-follow-row__name {
		font-weight: 600;
	}

	.rt-follow-row__name {
		color: var(--rt-ink);
		text-decoration: none;
	}

	.rt-follow-row__name::after {
		content: '';
		position: absolute;
		inset: 0;
	}

	@media (hover: hover) {
		.rt-follow-row__name:hover {
			text-decoration: underline;
		}
	}

	.rt-follow-row__name:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-follow-row__handle,
	.rt-follow-row__bio {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}

	.rt-follow-row__handle {
		color: var(--rt-ink-2);
	}

	.rt-follow-row__bio {
		margin-top: 0.25rem;
	}

	.rt-follow-row__toggle {
		position: relative;
		flex: none;
		align-self: flex-start;
		height: 2.25rem;
		padding: 0 1rem;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
		color: var(--rt-paper);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		cursor: pointer;
	}

	.rt-follow-row__toggle::after {
		content: '';
		position: absolute;
		inset: -0.25rem 0;
	}

	.rt-follow-row__toggle[aria-pressed='true'] {
		background: transparent;
		color: var(--rt-ink);
		box-shadow: inset 0 0 0 1px var(--rt-line);
	}

	.rt-follow-row__toggle:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>
