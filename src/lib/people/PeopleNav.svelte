<script>
	import SubMenu from '#lib/components/SubMenu/SubMenu.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { PAGES } from '#lib/nav.js';
	import { FOLLOWING, FOR_YOU, NEAR, PROFESSIONS, peopleHref } from './people.js';

	let { view, city = '', counts = null, signedIn = false } = $props();

	const mine = $derived([
		{ id: FOR_YOU, label: 'For you', icon: 'star' },
		...(signedIn ? [{ id: FOLLOWING, label: 'Following', icon: 'bell' }] : []),
		{ id: NEAR, label: 'Near you', icon: 'pin' }
	]);
	const items = $derived([
		...[...mine, ...PROFESSIONS].map(({ id, label }) => ({
			id,
			label,
			count: counts?.[id],
			href: peopleHref({ view: id, city })
		})),
		{ id: 'vetting', label: 'How we vet people', href: PAGES.trust.href }
	]);
</script>

{#snippet row({ id, label, icon })}
	<li>
		<a
			class="people-nav__link"
			href={peopleHref({ view: id, city })}
			aria-current={view === id ? 'page' : undefined}
		>
			<Icon name={icon} size={20} />
			<span class="people-nav__label">{label}</span>
			{#if counts?.[id] !== undefined}<span class="people-nav__count">{counts[id]}</span>{/if}
		</a>
	</li>
{/snippet}

<SubMenu {items} active={view} label="People">
	<nav class="people-nav rt-bleed" aria-label="People">
		<ul class="people-nav__list">
			{#each mine as item (item.id)}{@render row(item)}{/each}
		</ul>
		<h2 class="people-nav__title">Professionals</h2>
		<ul class="people-nav__list">
			{#each PROFESSIONS as item (item.id)}{@render row(item)}{/each}
		</ul>
		<a class="people-nav__link people-nav__link--vet" href={PAGES.trust.href}>
			<Icon name="verify" size={20} />
			<span class="people-nav__label">How we vet people</span>
		</a>
	</nav>
</SubMenu>

<style>
	.people-nav {
		display: flex;
		gap: var(--rt-space-2);
		overflow-x: auto;
		scrollbar-width: none;
	}
	.people-nav__list {
		display: flex;
		gap: var(--rt-space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.people-nav__title {
		display: none;
	}
	.people-nav__link {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		box-sizing: border-box;
		min-height: 2.75rem;
		padding: 0 var(--rt-space-4);
		border-radius: var(--rt-radius-pill);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
		color: var(--rt-ink-2);
		text-decoration: none;
		white-space: nowrap;
	}
	.people-nav__link:hover {
		color: var(--rt-ink);
	}
	.people-nav__link[aria-current] {
		background: var(--rt-wash);
		color: var(--rt-ink);
	}
	.people-nav__link:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: -2px;
	}
	.people-nav__count {
		font-variant-numeric: tabular-nums;
	}
	@media (min-width: 1024px) {
		.people-nav {
			flex-direction: column;
			gap: var(--rt-space-3);
			overflow: visible;
		}
		.people-nav__list {
			flex-direction: column;
			gap: var(--rt-space-1);
		}
		.people-nav__title {
			display: block;
			margin: 0;
			padding: var(--rt-space-4) var(--rt-space-3) 0;
			border-top: 1px solid var(--rt-line);
			font-size: var(--rt-meta-size);
			line-height: var(--rt-meta-line);
			font-weight: var(--rt-weight-regular);
			color: var(--rt-ink-2);
		}
		.people-nav__link {
			gap: var(--rt-space-3);
			padding: 0 var(--rt-space-3);
			border-radius: var(--rt-radius-squircle-24);
			corner-shape: var(--rt-corner-shape);
		}
		.people-nav__label {
			flex: 1;
		}
		.people-nav__link--vet {
			margin-top: var(--rt-space-2);
		}
	}
</style>
