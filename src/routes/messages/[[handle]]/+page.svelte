<script>
	import { useClerkContext } from 'svelte-clerk';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import { signInHref } from '#lib/auth';
	import ChatList from '#lib/messages/ChatList.svelte';
	import ChatView from '#lib/messages/ChatView.svelte';
	import { SAMPLE } from '#lib/messages/messages.svelte.js';

	let { data } = $props();

	const ctx = useClerkContext();
	const signedOut = $derived(ctx.isLoaded && !ctx.auth.userId);
</script>

<svelte:head><title>Messages · RealTalk</title></svelte:head>

<main class="messages" class:messages--open={data.handle}>
	<header class="messages__head">
		<h1>Messages</h1>
		{#if SAMPLE}
			<p>Preview: these are sample chats, and nothing you write is sent to anyone.</p>
		{/if}
	</header>
	{#if signedOut}
		<EmptyState icon="chat" title="Sign in to message members">
			{#snippet action()}
				<Button onclick={() => goto(signInHref(page.url.pathname))}>Sign in</Button>
			{/snippet}
		</EmptyState>
	{:else}
		<div class="messages__panes">
			<nav class="messages__list" aria-label="Chats"><ChatList active={data.handle} /></nav>
			<div class="messages__chat">
				{#if data.handle}
					{#key data.handle}<ChatView handle={data.handle} />{/key}
				{:else}
					<EmptyState
						icon="chat"
						title="Pick a chat"
						note="Or find a member under People and tap Message."
					/>
				{/if}
			</div>
		</div>
	{/if}
</main>

<style>
	.messages {
		box-sizing: border-box;
		width: 100%;
		max-width: 68rem;
		margin: 0 auto;
		padding: var(--rt-space-5) var(--rt-gutter);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.messages__head {
		margin-bottom: var(--rt-space-4);
	}
	.messages__head h1 {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}
	.messages__head p {
		margin: 0;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.messages__panes {
		display: grid;
		grid-template-columns: 21rem minmax(0, 1fr);
		height: calc(100dvh - var(--header-bottom, 0px) - 9rem);
		min-height: 26rem;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		overflow: hidden;
	}
	.messages__list {
		border-right: 1px solid var(--rt-line);
		overflow-y: auto;
	}
	.messages__chat {
		min-width: 0;
		min-height: 0;
	}
	@media (max-width: 767px) {
		.messages {
			padding: var(--rt-space-4) 0 0;
		}
		.messages__head {
			padding: 0 var(--rt-gutter);
		}
		.messages__panes {
			display: block;
			height: auto;
			border: 0;
			border-top: 1px solid var(--rt-line);
			border-radius: 0;
		}
		.messages__list {
			border-right: 0;
		}
		.messages__chat {
			display: none;
		}
		.messages--open {
			padding-top: 0;
		}
		.messages--open .messages__head h1,
		.messages--open .messages__list {
			display: none;
		}
		.messages--open .messages__head {
			margin: 0;
			padding-block: var(--rt-space-2);
		}
		.messages--open .messages__chat {
			display: block;
			height: calc(100dvh - var(--site-header-height, 7.5rem) - 5.5rem);
		}
	}
</style>
