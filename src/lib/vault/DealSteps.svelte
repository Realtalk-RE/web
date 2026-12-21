<script>
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Meter from '#lib/components/Meter/Meter.svelte';
	import Checkbox from '#lib/components/Toggle/Checkbox.svelte';
	import { closeDeal } from './closeDeal.js';
	import { BOARD, NEXT_STAGE, addSub, removeSub, setCheck, setStage, setSubDone } from './deals.js';
	import { stepGroups } from './steps.js';

	let { deal, stages, guide = false, onchange } = $props();

	const ctx = useClerkContext();
	const labelOf = (stage) => BOARD.find((s) => s.id === stage)?.label ?? '';
	const groups = $derived(stepGroups(deal, stages));

	let drafts = $state({ analyze: '', offer: '', escrow: '' });
	let closing = $state(false);

	function mark(row, on) {
		if (row.custom) setSubDone(deal.id, row.id, on);
		else setCheck(deal.id, row.id, on);
		onchange?.();
	}

	function addOwn(event, stage) {
		event.preventDefault();
		if (!addSub(deal.id, stage, drafts[stage])) return;
		drafts[stage] = '';
		onchange?.();
	}

	function drop(row) {
		removeSub(deal.id, row.id);
		onchange?.();
	}

	function move(stage) {
		setStage(deal.id, stage);
		onchange?.();
	}

	async function close() {
		closing = true;
		await closeDeal(deal, !!ctx.auth.userId);
		goto('/portfolio');
	}
</script>

{#each groups as group (group.id)}
	<div class="steps">
		{#if !guide}
			<div class="steps__head">
				<h3 class="steps__name">{group.label}</h3>
				<Meter label="{group.done}/{group.rows.length}" />
			</div>
		{/if}
		<ol class="steps__rows">
			{#each group.rows as row (row.id)}
				<li class="steps__row">
					{#if guide}
						<h3 class="steps__title">{row.title}</h3>
					{:else}
						<Checkbox label={row.title} checked={row.done} onchange={(on) => mark(row, on)} />
					{/if}
					{#if row.note}<p class="steps__note">{row.note}</p>{/if}
					{#if row.fine}<p class="steps__fine">{row.fine}</p>{/if}
					{#if row.actions.length || row.custom || (row.close && deal.stage === 'escrow')}
						<div class="steps__actions">
							{#each row.actions as action (action.label)}
								{#if !guide || !action.href.startsWith('mailto:')}
									<Button variant="tint" size="compact" href={action.href}>{action.label}</Button>
								{/if}
							{/each}
							{#if row.close && deal.stage === 'escrow'}
								<Button variant="primary" size="compact" disabled={closing} onclick={close}
									>Closed: add to My doors</Button
								>
							{/if}
							{#if row.custom}
								<Button variant="ghost-quiet" size="compact" onclick={() => drop(row)}
									>Remove</Button
								>
							{/if}
						</div>
					{/if}
				</li>
			{/each}
		</ol>
		{#if !guide}
			{#if group.id === deal.stage && group.done === group.rows.length && NEXT_STAGE[group.id]}
				<div class="steps__actions">
					<Button variant="primary" size="compact" onclick={() => move(NEXT_STAGE[group.id])}
						>Move to {labelOf(NEXT_STAGE[group.id])}</Button
					>
				</div>
			{/if}
			<form class="steps__own" onsubmit={(e) => addOwn(e, group.id)}>
				<Input label="Add your own step to {group.label}" bind:value={drafts[group.id]} />
				<Button type="submit" variant="tint" size="compact">Add</Button>
			</form>
		{/if}
	</div>
{/each}

<style>
	.steps {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.steps__head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
	}
	.steps__name,
	.steps__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.steps__title {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.steps__rows {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.steps__row {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.steps__note,
	.steps__fine {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.steps__fine {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.steps__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
	.steps__own {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-3);
	}
</style>
