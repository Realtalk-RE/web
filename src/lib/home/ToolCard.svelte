<script>
	import { goto } from '$app/navigation';
	import AdCard from '#lib/components/AdCard/AdCard.svelte';

	let { card } = $props();

	const tiles = $derived([{ icon: card.icon, tone: 'up' }]);
</script>

<aside aria-label={card.title}>
	<AdCard
		{tiles}
		title={card.title}
		body={card.body}
		actionLabel={card.actionLabel}
		onaction={() => goto(card.href)}
	/>
</aside>
