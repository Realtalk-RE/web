<script>
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { ADMIN_MAP, MENU, MENU_EXTRAS } from '#lib/nav.js';

	let { active = '', current = '', feedback = '', editor = false } = $props();

	const more = $derived([
		...MENU_EXTRAS,
		...(feedback ? [{ label: 'Send feedback', href: feedback }] : []),
		...(editor ? [ADMIN_MAP] : [])
	]);

	const holdsCurrent = (items) => items.some((item) => item.href === current);
	const currentPage = (href) => (href === current ? 'page' : undefined);
</script>

<nav class="site-menu" aria-label="Menu">
	{#each MENU as group (group.id)}
		<details class="site-menu__group" open={group.id === active || holdsCurrent(group.items)}>
			<summary
				class="site-menu__head"
				aria-current={group.id === active && !current ? 'true' : undefined}
			>
				<Icon name={group.icon} size={16} />
				<span class="site-menu__label">{group.label}</span>
				<span class="site-menu__caret"><Icon name="chevron-down" size={16} /></span>
			</summary>
			<ul class="site-menu__list">
				{#each group.items as item (item.href)}
					<li>
						<a
							class="site-menu__link"
							class:site-menu__link--step={item.step}
							href={item.href}
							aria-current={currentPage(item.href)}>{item.label}</a
						>
					</li>
				{/each}
			</ul>
		</details>
	{/each}
	<details class="site-menu__group" open={holdsCurrent(more)}>
		<summary class="site-menu__head">
			<Icon name="more" size={16} />
			<span class="site-menu__label">More</span>
			<span class="site-menu__caret"><Icon name="chevron-down" size={16} /></span>
		</summary>
		<ul class="site-menu__list">
			{#each more as item (item.href)}
				<li>
					<a class="site-menu__link" href={item.href} aria-current={currentPage(item.href)}
						>{item.label}</a
					>
				</li>
			{/each}
		</ul>
	</details>
	<a class="site-menu__all" href="/site-map" aria-current={currentPage('/site-map')}>
		<Icon name="layers" size={16} />
		See the whole site map
	</a>
</nav>

<style>
	.site-menu {
		display: flex;
		flex-direction: column;
		height: 100%;
		overflow-y: auto;
		padding: var(--rt-space-3) var(--rt-space-2);
		box-sizing: border-box;
	}
	.site-menu__head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		padding: var(--rt-space-2) var(--rt-space-3);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink);
		cursor: pointer;
		list-style: none;
	}
	.site-menu__head::-webkit-details-marker {
		display: none;
	}
	.site-menu__label {
		flex: 1 1 auto;
	}
	.site-menu__caret {
		display: inline-flex;
		color: var(--rt-ink-2);
		transition: transform var(--rt-motion) ease-out;
	}
	.site-menu__group[open] .site-menu__caret {
		transform: rotate(180deg);
	}
	.site-menu__list {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0 0 var(--rt-space-2);
		list-style: none;
	}
	.site-menu__link {
		display: block;
		padding: var(--rt-space-1) var(--rt-space-3) var(--rt-space-1) var(--rt-space-6);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		text-decoration: none;
		border-radius: calc(var(--rt-radius-squircle-24) / 2);
		corner-shape: var(--rt-corner-shape);
	}
	.site-menu__all {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		margin-top: auto;
		padding: var(--rt-space-2) var(--rt-space-3);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-blue-text);
		text-decoration: none;
	}
	.site-menu__head:hover,
	.site-menu__link:hover,
	.site-menu__head:focus-visible,
	.site-menu__link:focus-visible,
	.site-menu__all:hover,
	.site-menu__all:focus-visible,
	.site-menu [aria-current] {
		background: var(--rt-wash);
		border-radius: calc(var(--rt-radius-squircle-24) / 2);
		corner-shape: var(--rt-corner-shape);
	}
	.site-menu__link:hover,
	.site-menu__link:focus-visible,
	.site-menu__link[aria-current] {
		color: var(--rt-ink);
	}
	.site-menu__link[aria-current] {
		font-weight: var(--rt-weight-semibold);
	}
	.site-menu__link--step {
		padding-left: var(--rt-space-7);
	}
</style>
