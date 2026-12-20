<script>
	import { browser } from '$app/environment';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Button from '#lib/components/Button/Button.svelte';
	import StageMark from '#lib/components/StageMenu/StageMark.svelte';
	import { BOARD, getDeal, markOf, setCheck } from '#lib/vault/deals.js';
	import { nextStep, stepsFor } from '#lib/vault/steps.js';

	const deal = $derived.by(() => {
		const id = browser ? page.url.searchParams.get('deal') : null;
		return id ? getDeal(id) : null;
	});
	const steps = $derived(deal ? stepsFor(deal, deal.stage) : []);
	const current = $derived(deal ? nextStep(deal, deal.stage) : null);
	const at = $derived(current ? steps.findIndex((s) => s.id === current.id) : -1);
	const after = $derived(at >= 0 ? (steps[at + 1] ?? null) : null);
	const here = $derived(
		!!current?.actions?.some((a) => new URL(a.href, page.url).pathname === page.url.pathname)
	);
	const stageLabel = $derived(BOARD.find((s) => s.id === deal?.stage)?.label ?? '');

	const firstLink = (step) => step?.actions?.find((a) => !a.href.startsWith('mailto:'))?.href;

	function moveOn() {
		setCheck(deal.id, current.id, true);
		const fresh = getDeal(deal.id);
		const next = after && stepsFor(fresh, fresh.stage).find((s) => s.id === after.id);
		goto(firstLink(next) ?? `/deals/stage/${fresh.stage}`);
	}
</script>

{#if deal && current && here && !current.close}
	<section class="step-bar" aria-label="Your deal’s next step">
		<StageMark stage={markOf(deal.stage)} size={20} />
		<span class="step-bar__text">
			<span class="step-bar__where"
				>{deal.title} · {stageLabel}, step {at + 1} of {steps.length}</span
			>
			<b>{current.title}</b>
		</span>
		<Button variant="primary" onclick={moveOn}>
			{after ? `Done, next: ${after.title}` : `Done with ${current.title}`}
		</Button>
	</section>
{/if}

<style>
	.step-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-3);
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-well);
		background: var(--rt-wash);
		color: var(--rt-ink);
	}
	.step-bar__text {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 12rem;
	}
	.step-bar__where {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
