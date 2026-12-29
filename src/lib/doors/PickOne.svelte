<script>
	import ChoiceList from '#lib/components/ChoiceList/ChoiceList.svelte';

	let { question, value, options, hidden = false, onpick } = $props();
</script>

<div class="pick">
	{#if !hidden}<span class="pick__question">{question}</span>{/if}
	<ChoiceList {options} selected={[value]} label={question} {onpick} />
</div>

<style>
	.pick {
		grid-column: 1 / -1;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.pick__question {
		font-weight: var(--rt-weight-semibold);
	}
</style>
