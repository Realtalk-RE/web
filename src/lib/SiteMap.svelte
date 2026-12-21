<script>
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { MENU, MENU_EXTRAS } from '#lib/nav.js';

	let { moreLinks = [] } = $props();

	const extras = $derived([
		...MENU_EXTRAS,
		...moreLinks.filter((link) => !MENU_EXTRAS.some((extra) => extra.href === link.href))
	]);
</script>

<nav class="site-map" aria-label="Site map">
	<div class="site-map__groups">
		{#each MENU as group (group.id)}
			<section class="site-map__group">
				<a class="site-map__head" href={group.href}>
					<Icon name={group.icon} size={16} />
					{group.label}
				</a>
				<ul class="site-map__list">
					{#each group.items as item (item.href)}
						<li>
							<a class="site-map__link" class:site-map__link--step={item.step} href={item.href}
								>{item.label}</a
							>
						</li>
					{/each}
				</ul>
			</section>
		{/each}
	</div>
	{#if extras.length}
		<ul class="site-map__extras">
			{#each extras as link (link.href)}
				<li><a class="site-map__extra" href={link.href}>{link.label}</a></li>
			{/each}
		</ul>
	{/if}
</nav>

<style>
	.site-map {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-6);
	}
	.site-map__groups {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
		gap: var(--rt-space-5);
	}
	.site-map__group {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		min-width: 0;
	}
	.site-map__head {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink);
		text-decoration: none;
	}
	.site-map__list,
	.site-map__extras {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.site-map__extras {
		flex-direction: row;
		flex-wrap: wrap;
		gap: var(--rt-space-2) var(--rt-space-5);
		padding-top: var(--rt-space-4);
		border-top: 1px solid var(--rt-line);
	}
	.site-map__link,
	.site-map__extra {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		text-decoration: none;
	}
	.site-map__head:hover,
	.site-map__link:hover,
	.site-map__extra:hover,
	.site-map__head:focus-visible,
	.site-map__link:focus-visible,
	.site-map__extra:focus-visible {
		color: var(--rt-blue-text);
		text-decoration: underline;
	}
	.site-map__link--step {
		padding-left: var(--rt-space-4);
	}
</style>
