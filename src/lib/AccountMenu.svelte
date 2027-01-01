<script>
	import Icon from '#lib/components/Icon/Icon.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import { unreadMark } from '#lib/vault/reminderTimes.js';

	let { notifications = 0, unread = 0, messaging = false, onsignout } = $props();

	const GAP = 8;

	let menu = $state();
	let anchor = $state(null);
	let open = $state(false);

	const items = $derived([
		{ id: 'profile', icon: 'account', label: 'Dashboard', href: '/me/profile' },
		{
			id: 'notifications',
			icon: 'bell',
			label: 'Notifications',
			href: '/me/profile#notifications',
			count: notifications
		},
		...(messaging
			? [{ id: 'messages', icon: 'chat', label: 'Messages', href: '/messages', count: unread }]
			: []),
		{ id: 'settings', icon: 'sliders', label: 'Settings', href: '/me/settings/account' },
		{ id: 'signout', icon: 'sign-out', label: 'Sign out' }
	]);

	function place() {
		if (!anchor || !menu) return;
		const rect = anchor.getBoundingClientRect();
		menu.style.top = `${rect.bottom + GAP}px`;
		menu.style.right = `${document.documentElement.clientWidth - rect.right}px`;
	}

	export function toggle(element, wasOpen) {
		anchor = element;
		if (wasOpen || menu.matches(':popover-open')) return close();
		place();
		menu.showPopover();
	}

	export const isOpen = () => open;

	function close() {
		if (menu?.matches(':popover-open')) menu.hidePopover();
	}

	function choose(item) {
		close();
		if (item.id === 'signout') onsignout?.();
	}

	function ontoggle(event) {
		open = event.newState === 'open';
		anchor?.setAttribute('aria-expanded', String(open));
		if (open) menu.querySelector('a')?.focus({ preventScroll: true });
	}

	$effect(() => {
		if (!open) return;
		window.addEventListener('scroll', place, true);
		window.addEventListener('resize', place);
		return () => {
			window.removeEventListener('scroll', place, true);
			window.removeEventListener('resize', place);
		};
	});
</script>

<nav bind:this={menu} class="account-menu" popover="auto" aria-label="Your account" {ontoggle}>
	{#each items as item (item.id)}
		<ListRow
			title={item.label}
			href={item.href}
			compact
			divider={false}
			onclick={() => choose(item)}
		>
			{#snippet leading()}<Icon name={item.icon} size={16} />{/snippet}
			{#snippet trailing()}
				{#if item.count}
					<span class="account-menu__count" aria-label="{item.count} waiting"
						>{unreadMark(item.count)}</span
					>
				{/if}
			{/snippet}
		</ListRow>
	{/each}
</nav>

<style>
	.account-menu {
		inset: auto;
		box-sizing: border-box;
		width: 11rem;
		max-width: calc(100% - 2 * var(--rt-gutter));
		margin: 0;
		padding: var(--rt-space-1) var(--rt-space-3);
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
	}
	.account-menu :global(.rt-list-row) {
		gap: var(--rt-space-2);
		min-height: 2rem;
	}
	.account-menu :global(.rt-list-row__title) {
		color: var(--rt-ink);
		font-weight: var(--rt-weight-semibold);
	}
	@media (max-width: 767px) {
		.account-menu :global(.rt-list-row) {
			min-height: 2.5rem;
		}
	}
	.account-menu__count {
		box-sizing: border-box;
		min-width: 1.25rem;
		padding: 0 var(--rt-space-1);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-error);
		color: var(--rt-on-cta);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
		text-align: center;
	}
</style>
