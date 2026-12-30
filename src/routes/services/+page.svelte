<script>
	import Card from '#lib/components/Card/Card.svelte';
	import DealsSheet from '#lib/vault/DealsSheet.svelte';
	import { SUPPORT_SERVICES } from '#lib/vault/services.js';
</script>

<svelte:head><title>Support services · RealTalk</title></svelte:head>

<DealsSheet
	active="services"
	title="Deal funnel"
	intro="Support services: hand off the legwork of finding deals. These are coming soon."
	ruled={false}
>
	<ul class="services">
		{#each SUPPORT_SERVICES as service (service.id)}
			<li>
				<Card padding="var(--rt-space-5)">
					<div class="services__item">
						<h2 class="services__name">{service.name}</h2>
						<p class="services__note">{service.note}</p>
						<span class="services__soon">Coming soon</span>
					</div>
				</Card>
			</li>
		{/each}
	</ul>
</DealsSheet>

<style>
	.services {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
		gap: var(--rt-space-4);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.services__item {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.services__name {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink);
	}
	.services__note {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.services__soon {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink-2);
	}
</style>
