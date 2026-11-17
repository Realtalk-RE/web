<script>
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';
	import SegmentedControl from '../SegmentedControl/SegmentedControl.svelte';
	import ReceiptPrinter from '../ReceiptPrinter/ReceiptPrinter.svelte';
	import CalculatorStep from './CalculatorStep.svelte';
	import CalculatorFields from './CalculatorFields.svelte';
	import CalculatorReceipt from './CalculatorReceipt.svelte';
	import CalculatorShare from './CalculatorShare.svelte';
	import CalculatorNextSteps from './CalculatorNextSteps.svelte';
	import { cashFlow } from './cashFlow.js';
	import { calculators, formatValue } from './calculators.js';

	let {
		calculator = calculators[0],
		section = 'Analyze',
		sectionHref = '#',
		name = 'Cash flow',
		image = '',
		title = '',
		source = '',
		locked = false,
		stepping = $bindable(true),
		step = $bindable(0),
		values = $bindable({}),
		runs = $bindable(1),
		helping = $bindable(false),
		answers = $bindable([]),
		note = $bindable(''),
		posted = $bindable(false),
		forumName = '',
		sourcesLabel = 'Sources',
		sourcesHref = '#',
		oncopy,
		onsend,
		onpost,
		onrun,
		upsell
	} = $props();

	const MODES = [
		{ id: 'one', label: 'One at a time' },
		{ id: 'all', label: 'All at once' }
	];

	const result = $derived(cashFlow(values));
	const summary = $derived(calculator.run(values));
	const receipt = $derived(calculator.receipt(values));
	const unanswered = $derived(
		calculator.steps.some((s) => !s.canSkip && !values[s.key])
	);
	const pending = $derived(
		stepping
			? calculator.steps
					.filter((s, i) => i >= step && !values[s.key])
					.map((s) => s.key)
			: []
	);
	const today = new Date().toLocaleDateString('en-US', {
		month: 'short',
		day: 'numeric',
		year: 'numeric'
	});
	const figure = $derived(
		`${summary.format === 'money' && summary.up && summary.value > 0 ? '+' : ''}${formatValue(summary.value, summary.format)}${summary.per ?? ''}`
	);
	const plain = $derived(
		calculator.plain?.(values, title) ??
			`${title || 'This deal'}: ${summary.label.toLowerCase()} comes to ${formatValue(summary.value, summary.format)}${summary.per ? ' a month' : ''}. ${summary.note}.`
	);

	let sharing = $state(false);
	let shareBusy = $state(false);
	let shareError = $state('');
	let done = $state('');
	let printStage = $state('idle');
	let gateDialog = $state();
	let gateDismissed = $state(false);
	const gateOpen = $derived(locked && !!upsell && !gateDismissed);

	$effect(() => {
		if (!locked) gateDismissed = false;
	});

	$effect(() => {
		if (!gateDialog) return;
		if (gateOpen && !gateDialog.open) gateDialog.showModal();
		else if (!gateOpen && gateDialog.open) gateDialog.close();
	});

	function edit() {
		stepping = true;
		step = 0;
		helping = false;
		answers = [];
		done = '';
		printStage = 'idle';
	}

	async function run() {
		if (onrun && (await onrun()) === false) return;
		stepping = false;
		runs += 1;
		posted = false;
		done = '';
		printStage = 'processing';
	}

	function pickMode(id) {
		if (id === 'one' && !stepping) edit();
		else if (id === 'all' && stepping) {
			stepping = false;
			helping = false;
			done = '';
			printStage = 'idle';
		}
	}

	async function post(text) {
		if (!onpost) return false;
		shareBusy = true;
		shareError = '';
		try {
			const ok = (await onpost(text, result)) !== false;
			if (ok) posted = true;
			return ok;
		} catch (err) {
			shareError = err?.message || 'Couldn’t post that. Try again.';
			return false;
		} finally {
			shareBusy = false;
		}
	}

	async function copyLink() {
		try {
			await navigator.clipboard.writeText(window.location.href);
		} catch {
			return;
		}
	}
</script>

<div class="rt-calculator">
	<div class="rt-calculator__work">
		<div class="rt-calculator__intro">
			<nav class="rt-calculator__trail" aria-label="Breadcrumb">
				<a href={sectionHref}>{section}</a><span aria-hidden="true">›</span><span
					aria-current="page">{name}</span
				>
			</nav>
			<h1>{name}</h1>
			{#if calculator.pitch}<p>{calculator.pitch}</p>{/if}
		</div>

		<div class="rt-calculator__subject">
			{#if image}<img src={image} alt="" />{/if}
			<span class="rt-calculator__about">
				<b>{title}</b>
				{#if source}<span>{source}</span>{/if}
			</span>
			<div class="rt-calculator__modes">
				<SegmentedControl
					size="compact"
					label="How to enter numbers"
					options={MODES}
					active={stepping ? 'one' : 'all'}
					onchange={pickMode}
				/>
			</div>
		</div>

		{#if stepping}
			<section class="rt-calculator__stepping" aria-label="One question at a time">
				<CalculatorStep steps={calculator.steps} bind:step bind:values onrun={run} />
			</section>
		{:else}
			<CalculatorFields steps={calculator.steps} fields={calculator.fields} bind:values />
			<Button
				variant="primary"
				size="large"
				shape="squircle"
				disabled={unanswered || printStage === 'processing' || printStage === 'printing'}
				onclick={run}
			>
				{runs > 0 && printStage !== 'idle' ? 'Print again' : 'Print my receipt'}
			</Button>
		{/if}

		{#if helping && !stepping}
			<CalculatorNextSteps {values} bind:answers {oncopy} {onsend} />
		{/if}
	</div>

	{#if !stepping}
	<aside class="rt-calculator__rail" aria-label="Receipt">
		{#key runs}
			<ReceiptPrinter bind:stage={printStage}>
				<CalculatorReceipt
					{receipt}
					{summary}
					{pending}
					{locked}
					{sourcesLabel}
					{sourcesHref}
					title="{name} receipt"
					place={title}
					date={today}
					run="Run {Math.max(1, runs)}"
				/>
			</ReceiptPrinter>
		{/key}
		{#if !stepping && !locked && printStage === 'complete'}
			<Button variant="primary" size="large" aria-haspopup="dialog" onclick={() => (sharing = true)}>
				<Icon name="upload" size={20} />Share
			</Button>
		{/if}

		{#if done && !stepping}
			<p class="rt-calculator__done" role="status">
				<Icon name="check" size={20} stroke={2.4} /><span>{done}</span>
			</p>
		{/if}

		{#if !stepping && !locked && !helping && calculator.nextSteps}
			<Button variant="secondary" onclick={() => (helping = true)}>Help me with next steps</Button>
		{/if}
	</aside>
	{/if}
</div>

{#if locked && upsell}
	<dialog
		class="rt-calculator__gate"
		bind:this={gateDialog}
		aria-label="Keep going with RealTalk Plus"
		onclose={() => (gateDismissed = true)}
	>
		{@render upsell()}
	</dialog>
{/if}

<CalculatorShare
	bind:open={sharing}
	bind:note
	subject={title}
	{figure}
	up={summary.up}
	{forumName}
	{plain}
	busy={shareBusy}
	error={shareError}
	onpost={onpost ? post : undefined}
	onpdf={() => window.print()}
	onlink={copyLink}
	ondone={(message) => (done = message)}
/>

<style>
	.rt-calculator {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 2rem;
		max-width: 40rem;
		margin: 0 auto;
		padding-top: 1.75rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	.rt-calculator__work {
		width: 100%;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	.rt-calculator__intro {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.375rem;
		text-align: center;
	}
	.rt-calculator__intro h1 {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}
	.rt-calculator__intro p {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.rt-calculator__trail {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-calculator__trail a {
		color: var(--rt-ink-2);
		text-decoration: none;
	}
	.rt-calculator__trail a:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-calculator__subject {
		display: flex;
		align-items: center;
		gap: 0.875rem;
		padding: 0.75rem;
		border-radius: calc(var(--rt-radius-squircle-40) - 0.5rem);
		corner-shape: var(--rt-corner-shape);
		box-shadow: inset 0 0 0 1px var(--rt-line);
	}
	.rt-calculator__subject img {
		flex: none;
		width: 4rem;
		height: 4rem;
		object-fit: cover;
		border-radius: calc(var(--rt-radius-squircle-24) - 0.125rem);
		corner-shape: var(--rt-corner-shape);
	}
	.rt-calculator__about {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		padding-left: 0.25rem;
	}
	.rt-calculator__about b {
		font-weight: 600;
	}
	.rt-calculator__about span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-calculator__modes {
		flex: none;
		width: 17rem;
	}

	.rt-calculator__stepping {
		padding: 2rem;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}

	.rt-calculator__rail {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		width: 100%;
		max-width: 26.25rem;
	}

	.rt-calculator__gate {
		box-sizing: border-box;
		width: min(42rem, 100% - 2rem);
		max-height: 100dvh;
		margin: auto;
		padding: 0;
		border: 0;
		overflow: auto;
		background: transparent;
		color: var(--rt-ink);
	}
	.rt-calculator__gate::backdrop {
		background: color-mix(in srgb, var(--rt-ink) 32%, transparent);
		backdrop-filter: blur(14px);
	}
	.rt-calculator__rail > :global(.rt-button) {
		width: 100%;
		gap: 0.625rem;
	}
	.rt-calculator__done {
		display: flex;
		align-items: center;
		gap: 0.625rem;
		margin: 0;
		padding: 0.75rem 1rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: color-mix(in srgb, var(--rt-up) 8%, transparent);
		font-weight: 600;
	}
	.rt-calculator__done :global(svg) {
		flex: none;
		color: var(--rt-up);
	}

	@media (max-width: 40rem) {
		.rt-calculator__subject {
			flex-wrap: wrap;
		}
		.rt-calculator__modes {
			width: 100%;
		}
		.rt-calculator__stepping {
			padding: 1.25rem;
		}
	}

	@media print {
		:global(body *) {
			visibility: hidden;
		}
		.rt-calculator__rail :global(.rt-receipt-printer__paper),
		.rt-calculator__rail :global(.rt-receipt-printer__paper *) {
			visibility: visible;
		}
		.rt-calculator__rail :global(.rt-receipt-printer__paper) {
			position: absolute;
			inset: 0 auto auto 0;
			width: 26.25rem;
		}
	}
</style>
