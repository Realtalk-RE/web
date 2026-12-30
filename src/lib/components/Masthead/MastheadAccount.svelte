<script>
	import Button from '../Button/Button.svelte';
	import Avatar from '../Avatar/Avatar.svelte';
	import Icon from '../Icon/Icon.svelte';
	import Meter from '../Meter/Meter.svelte';
	import AlertsBell from './AlertsBell.svelte';

	let {
		account = 'signedOut',
		freeLeft = 4,
		avatar = '',
		avatarSeed = '',
		alerts = 0,
		alertsPanel,
		squadInvites = 0,
		onsignin,
		onsubscribe,
		onprofile,
		onsettings,
		onsignout,
		onsaved,
		onalerts,
		onsquad
	} = $props();

	let menuOpen = $state(false);
	let root = $state();
	let trigger = $state();

	const items = $derived([
		{ id: 'profile', icon: 'account', label: 'Visit profile', run: onprofile },
		{ id: 'settings', icon: 'sliders', label: 'Settings', run: onsettings },
		{ id: 'signout', icon: 'sign-out', label: 'Sign out', run: onsignout }
	]);

	function choose(item) {
		menuOpen = false;
		item.run?.();
	}

	function onkeydown(event) {
		if (event.key === 'Escape' && menuOpen) {
			menuOpen = false;
			trigger?.focus();
			return;
		}
		if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
		event.preventDefault();
		if (!menuOpen) {
			menuOpen = true;
			return;
		}
		const entries = [...root.querySelectorAll('[role="menuitem"]')];
		const at = entries.indexOf(document.activeElement);
		const next =
			event.key === 'ArrowDown' ? Math.min(entries.length - 1, at + 1) : Math.max(0, at - 1);
		entries[next]?.focus();
	}

	function onfocusout(event) {
		if (!root.contains(event.relatedTarget)) menuOpen = false;
	}
</script>

<svelte:window
	onclick={(event) => {
		if (menuOpen && root && !root.contains(event.target)) menuOpen = false;
	}}
/>

<div class="rt-masthead-account" class:rt-masthead-account--out={account === 'signedOut'}>
	{#if account !== 'signedOut'}
		<div class="rt-masthead-account__menu" bind:this={root} {onfocusout}>
			<button
				bind:this={trigger}
				type="button"
				class="rt-masthead-account__avatar"
				aria-label="Your account"
				aria-haspopup="menu"
				aria-expanded={menuOpen}
				{onkeydown}
				onclick={() => (menuOpen = !menuOpen)}
			>
				<Avatar src={avatar} seed={avatarSeed} alt="" size={32} />
			</button>
			{#if menuOpen}
				<ul class="rt-masthead-account__list" role="menu" aria-label="Your account" {onkeydown}>
					{#each items as item (item.id)}
						<li role="none">
							<button
								type="button"
								role="menuitem"
								class="rt-masthead-account__item"
								onclick={() => choose(item)}
							>
								<Icon name={item.icon} size={20} />
								{item.label}
							</button>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	{:else}
		<button
			type="button"
			class="rt-masthead-account__avatar"
			aria-label="Your account"
			onclick={() => onsignin?.()}
		>
			<Avatar src={avatar} seed={avatarSeed} alt="" size={32} />
		</button>
	{/if}

	{#if account === 'signedOut'}
		<Button variant="ghost" size="small" onclick={() => onsignin?.()}>Sign in</Button>
	{:else if account === 'metered' && freeLeft != null}
		<Meter label="{freeLeft} free {freeLeft === 1 ? 'article' : 'articles'} left" />
	{:else if account === 'subscriber'}
		<button
			type="button"
			class="rt-masthead-account__icon"
			aria-label="Saved stories"
			onclick={() => onsaved?.()}
		>
			<Icon name="bookmark" size={20} />
		</button>
	{/if}

	{#if alertsPanel || (onalerts && account !== 'signedOut')}
		<AlertsBell {alerts} {onalerts} panel={alertsPanel} />
	{/if}

	{#if onsquad && account !== 'signedOut'}
		<button
			type="button"
			class="rt-masthead-account__icon"
			aria-label={squadInvites ? `Your squad, ${squadInvites} invites` : 'Your squad'}
			onclick={() => onsquad()}
		>
			<Icon name="people" size={20} />
			{#if squadInvites}<span class="rt-masthead-account__dot" aria-hidden="true"></span>{/if}
		</button>
	{/if}

	{#if account !== 'subscriber'}
		<Button variant="primary" size="small" onclick={() => onsubscribe?.()}>Subscribe</Button>
	{/if}
</div>

<style>
	.rt-masthead-account {
		flex: none;
		display: flex;
		align-items: center;
		gap: 0.75rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
	}

	.rt-masthead-account--out {
		gap: var(--rt-space-2);
	}

	.rt-masthead-account__icon,
	.rt-masthead-account__avatar {
		padding: 0;
		border: 0;
		background: none;
		color: var(--rt-ink);
		font: inherit;
		cursor: pointer;
	}

	.rt-masthead-account__icon {
		position: relative;
		width: 2.75rem;
		height: 2.75rem;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.rt-masthead-account__dot {
		position: absolute;
		top: 0.5625rem;
		right: 0.625rem;
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		background: var(--rt-blue);
		box-shadow: 0 0 0 2px var(--rt-screen);
	}

	.rt-masthead-account__avatar {
		position: relative;
		display: flex;
		border-radius: 50%;
	}

	.rt-masthead-account__avatar::after {
		content: '';
		position: absolute;
		inset: -0.375rem;
	}

	.rt-masthead-account__menu {
		position: relative;
		display: flex;
	}

	.rt-masthead-account__list {
		position: absolute;
		z-index: var(--rt-z-menu);
		top: calc(100% + 0.75rem);
		right: 0;
		min-width: 13rem;
		margin: 0;
		padding: 0.5rem;
		list-style: none;
		background: var(--rt-paper);
		color: var(--rt-ink);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}

	.rt-masthead-account__item {
		width: 100%;
		height: 2.75rem;
		padding: 0 0.75rem;
		border: 0;
		border-radius: 1rem;
		corner-shape: var(--rt-corner-shape);
		background: transparent;
		color: inherit;
		font: inherit;
		text-align: left;
		display: flex;
		align-items: center;
		gap: 0.75rem;
		cursor: pointer;
	}

	.rt-masthead-account__item:hover,
	.rt-masthead-account__item:focus-visible {
		outline: none;
		background: var(--rt-wash);
	}

	.rt-masthead-account__icon:focus-visible,
	.rt-masthead-account__avatar:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>
