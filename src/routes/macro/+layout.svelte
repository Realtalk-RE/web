<script>
	import SubMenu from '#lib/components/SubMenu/SubMenu.svelte';
	import { page } from '$app/state';
	import SectionNav from '#lib/components/SectionNav/SectionNav.svelte';
	import { MACRO_PAGES, activeMacroPage } from '#lib/macro/macro.js';

	let { children } = $props();

	const active = $derived(activeMacroPage(page.url.pathname));
	const title = $derived(MACRO_PAGES.find(({ id }) => id === active)?.label ?? 'Macro');
</script>

<svelte:head><title>{title} · RealTalk</title></svelte:head>

<div class="macro">
	<SubMenu items={MACRO_PAGES} {active} label="Macro">
		<div class="macro__nav rt-bleed rt-bleed--flush">
			<SectionNav items={MACRO_PAGES} {active} label="Macro" />
		</div>
	</SubMenu>
	<main class="macro__main">{@render children()}</main>
</div>

<style>
	.macro {
		--rt-bleed: var(--rt-gutter);
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--rt-space-5);
		padding: var(--rt-space-4) var(--rt-gutter) var(--rt-space-7);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.macro__nav {
		min-width: 0;
	}
	.macro__main {
		--rt-bleed: 0rem;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-7);
	}
	@media (max-width: 767px) {
		.macro {
			gap: var(--rt-space-4);
			padding-top: var(--rt-space-1);
		}
	}
	@media (min-width: 1024px) {
		.macro {
			grid-template-columns: 15rem minmax(0, 1fr);
			gap: var(--rt-space-7);
			padding-block: var(--rt-space-6) var(--rt-space-8);
		}
		.macro__nav {
			--rt-bleed: 0rem;
		}
	}
</style>
