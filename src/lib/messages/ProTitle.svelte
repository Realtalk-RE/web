<script>
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { professionOf } from '#lib/profile/about.js';

	let { profession = '' } = $props();

	const pro = $derived(professionOf(profession));
</script>

{#if pro}
	<span class="pro-title pro-title--{pro.id}"><Icon name={pro.icon} size={14} />{pro.title}</span>
{/if}

<style>
	.pro-title {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-1);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink);
	}
	.pro-title--agent {
		color: var(--rt-blue-text);
	}
	.pro-title--lender {
		color: var(--rt-up);
	}
	.pro-title--insurance {
		color: var(--rt-gold-5);
	}
	:global([data-theme='dark']) .pro-title--insurance {
		color: var(--rt-gold-3);
	}
</style>
