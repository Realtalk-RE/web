<script>
	/**
	 * RealTalk AvatarGroup — overlapping avatar stack with a "+N" overflow pill.
	 * Imports Avatar from the same component folder (not a separately reused atom elsewhere).
	 */
	import Avatar from './Avatar.svelte';

	let { people = [], max = 4, size = 32 } = $props();

	let visible = $derived(people.slice(0, max));
	let overflow = $derived(Math.max(0, people.length - max));
</script>

<span class="rt-avatar-group">
	{#each visible as person, i (i)}
		<span class="rt-avatar-group__item" style:z-index={visible.length - i}>
			<Avatar src={person.src} alt={person.alt} seed={person.seed ?? person.alt} {size} />
		</span>
	{/each}
	{#if overflow > 0}
		<span class="rt-avatar-group__overflow">+{overflow}</span>
	{/if}
</span>

<style>
	.rt-avatar-group {
		display: inline-flex;
		align-items: center;
	}

	.rt-avatar-group__item {
		position: relative;
		display: inline-flex;
		margin-left: -0.5rem;
		border-radius: 50%;
		box-shadow: 0 0 0 2px var(--rt-paper);
	}
	.rt-avatar-group__item:first-child {
		margin-left: 0;
	}

	.rt-avatar-group__overflow {
		margin-left: 0.5rem;
		color: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
	}
</style>
