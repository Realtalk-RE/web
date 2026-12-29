<script>
	import Button from '#lib/components/Button/Button.svelte';

	let { move, plan, ontoggle } = $props();
	const added = $derived(plan.includes(move.id));
</script>

<Button
	variant={added ? 'outline' : 'primary'}
	size="compact"
	aria-pressed={added}
	onclick={() => ontoggle(move)}
>
	{added ? '✓ In my plan' : (move.verb ?? 'Add to my plan')}
</Button>
