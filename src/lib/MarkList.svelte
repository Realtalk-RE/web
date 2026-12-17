<script>
	import Icon from '#lib/components/Icon/Icon.svelte';

	let { items, mark = 'check' } = $props();
</script>

<ul class="marks">
	{#each items as item (item)}
		<li>
			<span class="marks__icon marks__icon--{mark}" aria-hidden="true"
				><Icon name={mark} size={18} /></span
			>
			{item}
		</li>
	{/each}
</ul>

<style>
	.marks {
		display: grid;
		gap: var(--rt-space-3) var(--rt-space-6);
		width: 100%;
		margin: 0;
		padding: 0;
		list-style: none;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.marks li {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: var(--rt-space-3);
	}
	.marks__icon {
		display: flex;
		align-items: center;
		height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.marks__icon--check {
		color: var(--rt-up);
	}
	@media (min-width: 768px) {
		.marks {
			grid-template-columns: repeat(auto-fit, minmax(22rem, 1fr));
		}
	}
</style>
