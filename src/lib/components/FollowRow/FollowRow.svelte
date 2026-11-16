<script>
	import Avatar from '../Avatar/Avatar.svelte';
	import Logo from '../Logo/Logo.svelte';
	/**
	 * RealTalk FollowRow — canvas N3b "People in this story". A 44px avatar (the realtalk mark
	 * for `staff`, never an avatar), the name in 600, the handle in Meta Ink 2, a one-line bio in
	 * Meta, and a 36px Follow toggle: Follow is Ink-filled, Following is a Line-edged outline.
	 */
	let {
		name = '',
		handle = '',
		bio = '',
		avatarSrc = '',
		staff = false,
		following = false,
		onfollow
	} = $props();
</script>

<div class="rt-follow-row">
	{#if staff}
		<span class="rt-follow-row__mark" aria-hidden="true"><Logo kind="mark" size={41} /></span>
	{:else}
		<Avatar src={avatarSrc} alt="" size={44} />
	{/if}
	<span class="rt-follow-row__words">
		<b>{name}</b>
		{#if handle}<span class="rt-follow-row__handle">{handle}</span>{/if}
		{#if bio}<span class="rt-follow-row__bio">{bio}</span>{/if}
	</span>
	<button
		type="button"
		class="rt-follow-row__toggle"
		aria-pressed={following}
		aria-label="{following ? 'Following' : 'Follow'} {name}"
		onclick={() => onfollow?.()}>{following ? 'Following' : 'Follow'}</button
	>
</div>

<style>
	.rt-follow-row {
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

	.rt-follow-row__words b {
		font-weight: 600;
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
