<script>
	import Button from '#lib/components/Button/Button.svelte';

	let { person, onfollow } = $props();

	const name = $derived(person.displayName || person.handle);
	const label = $derived(person.isFollowing ? 'Following' : 'Follow');
</script>

<Button
	variant={person.isFollowing ? 'tertiary' : 'tint'}
	size="compact"
	aria-pressed={person.isFollowing}
	aria-label="{label} {name}"
	onclick={() => onfollow?.(person)}><span class="follow-label">{label}</span></Button
>

<style>
	.follow-label {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
</style>
