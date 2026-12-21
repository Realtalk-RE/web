<script module>
	import posts from './icons/posts.svg';
	import replies from './icons/replies.svg';
	import articles from './icons/articles.svg';
	import doors from './icons/doors.svg';
	import activity from './icons/activity.svg';

	export const profileTabIcons = { posts, replies, articles, doors, activity };
</script>

<script>
	let { tabs = [], active = '', onchange } = $props();
</script>

<div class="rt-profile-tabs" role="tablist" aria-label="Profile">
	{#each tabs as tab (tab.id)}
		<button
			type="button"
			role="tab"
			aria-selected={tab.id === active}
			class="rt-profile-tabs__tab"
			onclick={() => onchange?.(tab.id)}
		>
			{#if tab.icon ?? profileTabIcons[tab.id]}
				<img src={tab.icon ?? profileTabIcons[tab.id]} alt="" width="36" height="36" />
			{/if}
			{tab.label}
		</button>
	{/each}
</div>

<style>
	.rt-profile-tabs {
		display: flex;
		border-bottom: 1px solid var(--rt-line);
		overflow-x: auto;
		scrollbar-width: none;
	}

	.rt-profile-tabs__tab {
		flex: 1 0 auto;
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		height: 3.75rem;
		padding: 0 0.75rem;
		border: 0;
		background: none;
		color: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		cursor: pointer;
	}
	.rt-profile-tabs__tab img {
		opacity: 0.72;
	}

	.rt-profile-tabs__tab[aria-selected='true'] {
		color: var(--rt-ink);
		font-weight: 600;
		box-shadow: inset 0 -2px 0 var(--rt-ink);
	}
	.rt-profile-tabs__tab[aria-selected='true'] img {
		opacity: 1;
	}

	.rt-profile-tabs__tab:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}

	@media (max-width: 767px) {
		.rt-profile-tabs__tab {
			gap: var(--rt-space-2);
			padding: 0 0.5rem;
		}
		.rt-profile-tabs__tab img {
			width: 1.5rem;
			height: 1.5rem;
		}
	}
</style>
