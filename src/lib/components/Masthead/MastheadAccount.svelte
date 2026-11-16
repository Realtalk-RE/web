<script>
	/**
	 * RealTalk MastheadAccount — canvas N0 "Nav bar · account states", the right end of the
	 * masthead row. Subscribe (the one filled blue in the chrome, rule 01) shows until you
	 * subscribe.
	 *  - signedOut:  Sign in (Ink 600 text) · Subscribe.
	 *  - metered:    the free-article Meter (counts down from 4; freeLeft=null hides it) ·
	 *                Subscribe · your avatar.
	 *  - subscriber: Saved stories · Alerts (a Blue dot when there are new ones) · your avatar.
	 */
	import Button from '../Button/Button.svelte';
	import Avatar from '../Avatar/Avatar.svelte';
	import Icon from '../Icon/Icon.svelte';
	import Meter from '../Meter/Meter.svelte';

	let {
		account = 'signedOut', // 'signedOut' | 'metered' | 'subscriber'
		freeLeft = 4,
		avatar = '',
		alerts = 0,
		onsignin,
		onsubscribe,
		onaccount,
		onsaved,
		onalerts
	} = $props();
</script>

<div class="rt-masthead-account" class:rt-masthead-account--out={account === 'signedOut'}>
	{#if account === 'signedOut'}
		<button type="button" class="rt-masthead-account__text" onclick={() => onsignin?.()}
			>Sign in</button
		>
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
		<button
			type="button"
			class="rt-masthead-account__icon"
			aria-label={alerts ? `Alerts, ${alerts} new` : 'Alerts'}
			onclick={() => onalerts?.()}
		>
			<Icon name="bell" size={20} />
			{#if alerts}<span class="rt-masthead-account__dot" aria-hidden="true"></span>{/if}
		</button>
	{/if}

	{#if account !== 'subscriber'}
		<Button variant="primary" size="small" onclick={() => onsubscribe?.()}>Subscribe</Button>
	{/if}

	{#if account !== 'signedOut'}
		<button
			type="button"
			class="rt-masthead-account__avatar"
			aria-label="Your account"
			onclick={() => onaccount?.()}
		>
			<Avatar src={avatar} alt="" size={32} />
		</button>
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
		gap: 0.25rem;
	}

	.rt-masthead-account__text,
	.rt-masthead-account__icon,
	.rt-masthead-account__avatar {
		padding: 0;
		border: 0;
		background: none;
		color: var(--rt-ink);
		font: inherit;
		cursor: pointer;
	}

	.rt-masthead-account__text {
		height: 2.25rem;
		padding: 0 0.5rem;
		font-weight: 600;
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
		box-shadow: 0 0 0 2px var(--rt-paper);
	}

	/* A 32px avatar with a 44px hit area. */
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

	.rt-masthead-account__text:focus-visible,
	.rt-masthead-account__icon:focus-visible,
	.rt-masthead-account__avatar:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>
