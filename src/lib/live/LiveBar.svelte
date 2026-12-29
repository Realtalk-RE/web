<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import LiveIndicator from '#lib/components/LiveIndicator/LiveIndicator.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import { snippet } from './live.js';
	import { live } from './live.svelte.js';
	import LiveFeed from './LiveFeed.svelte';

	let { onsend, onopen } = $props();

	let open = $state(false);
	const latest = $derived(live.posts[0]);

	async function send(text) {
		const sent = await onsend(text);
		if (!sent) open = false;
		return sent;
	}

	function openPost(post) {
		open = false;
		onopen(post);
	}
</script>

<div class="live-bar">
	<Button class="live-bar__open" aria-haspopup="dialog" onclick={() => (open = true)}>
		<LiveIndicator />
		<span class="live-bar__text">
			{#if latest}<b>{latest.mine ? 'You' : latest.handle}</b> {snippet(latest.body)}
			{:else}Share a thought or question{/if}
		</span>
		<Icon name="chevron-right" size={20} />
	</Button>
</div>

<Sheet bind:open tall label="Live feed">
	<div class="live-bar__sheet"><LiveFeed onsend={send} onopen={onopen && openPost} /></div>
</Sheet>

<style>
	.live-bar {
		border-bottom: 1px solid var(--rt-line);
	}
	.live-bar :global(.live-bar__open) {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		box-sizing: border-box;
		width: 100%;
		min-height: 3rem;
		padding: var(--rt-space-2) var(--rt-gutter);
		border: 0;
		background: none;
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		text-align: start;
		cursor: pointer;
	}
	.live-bar :global(.live-bar__open:focus-visible) {
		outline: var(--rt-focus-ring);
		outline-offset: calc(-1 * var(--rt-focus-offset));
	}
	.live-bar__text {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.live-bar__sheet {
		box-sizing: border-box;
		height: min(44rem, 85dvh);
		padding: var(--rt-space-4);
	}
	.live-bar :global(.rt-live-indicator__pill) {
		display: inline-flex;
		align-items: center;
	}
</style>
