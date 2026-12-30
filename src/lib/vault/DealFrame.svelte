<script>
	import SubMenu from '#lib/components/SubMenu/SubMenu.svelte';
	import { afterNavigate } from '$app/navigation';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import StageTabs from '#lib/components/StageMenu/StageTabs.svelte';

	let { stages = [], active = '', label, back = '', backLabel = '', onfollow, children } = $props();
	let frame = $state();
	const menuStages = $derived(stages.map((stage) => ({ ...stage, reset: false })));

	afterNavigate(() => frame?.closest('dialog')?.scrollTo(0, 0));
</script>

<div class="frame" bind:this={frame}>
	<header class="frame__bar">
		{#if back}
			<Button
				variant="ghost"
				shape="circle"
				size="compact"
				href={back}
				aria-label={backLabel}
				data-sveltekit-reset="false"
			>
				<Icon name="arrow-left" size={20} />
			</Button>
		{/if}
		<SubMenu items={menuStages} {active} {label} {onfollow}>
			<StageTabs {stages} {active} {label} {onfollow} />
		</SubMenu>
		<Button
			variant="ghost"
			shape="circle"
			size="compact"
			href="/deals"
			aria-label="Close"
			data-sveltekit-reset="false"
		>
			<Icon name="x" size={20} />
		</Button>
	</header>
	<div class="frame__body">{@render children?.()}</div>
</div>

<style>
	.frame {
		font-family: var(--rt-font-family);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
		color: var(--rt-ink);
	}
	.frame__bar {
		position: sticky;
		top: 0;
		z-index: var(--rt-z-sticky);
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		padding: var(--rt-space-3) var(--rt-space-5);
		border-bottom: 1px solid var(--rt-line);
		background: var(--rt-paper);
	}
	.frame__body {
		box-sizing: border-box;
		width: 100%;
		max-width: calc(var(--rt-width-wide) + 2 * var(--rt-space-5));
		margin: 0 auto;
		padding: var(--rt-space-2) var(--rt-space-5) var(--rt-space-8);
	}
	@media (max-width: 40rem) {
		.frame__bar {
			padding: var(--rt-space-2) var(--rt-space-3);
		}
		.frame__body {
			padding-inline: var(--rt-gutter);
		}
	}
</style>
