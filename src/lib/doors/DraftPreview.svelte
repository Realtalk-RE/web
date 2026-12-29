<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { percent, returnsOf, signedUsd, toneOf, usdOrDash } from './numbers.js';
	import { houseFrom } from './record.js';
	import { pickFile, shrinkPhoto } from './photo.js';

	let { draft, need = '', onphoto } = $props();

	const house = $derived(houseFrom(draft));
	const returns = $derived(returnsOf(house));
	const cashFlow = $derived(draft.hasLoan ? returns.cashFlow : null);
	const equity = $derived(draft.hasLoan ? returns.equity : null);
	const share = (n) => (n === null || cashFlow === null ? '–' : percent(n));
	let problem = $state('');

	async function choosePhoto() {
		problem = '';
		const file = await pickFile('image/jpeg,image/png,image/webp');
		if (!file) return;
		try {
			onphoto(await shrinkPhoto(file));
		} catch (error) {
			problem = error.message;
		}
	}
</script>

<aside class="preview" aria-label="How it will look">
	<div class="preview__photo">
		{#if draft.image}<img src={draft.image} alt="" />{/if}
		<div class="preview__words" class:preview__words--photo={draft.image}>
			<b>{draft.address.trim() || 'Your new house'}</b>
			<span>{draft.city.trim() || 'Address goes here'}</span>
		</div>
		<div class="preview__add">
			<Button variant="outline" size="small" onclick={choosePhoto}>
				<Icon name="photo" size={16} />
				{draft.image ? 'Change photo' : 'Add a photo'}
			</Button>
		</div>
	</div>
	{#if problem}<p class="preview__problem" role="alert">{problem}</p>{/if}
	<div>
		<span class="preview__label">Cash flow / mo</span>
		<b class="preview__flow preview__flow--{toneOf(cashFlow) ?? 'plain'}">
			{cashFlow === null ? '–' : signedUsd(cashFlow)}
		</b>
		{#if cashFlow === null && need}<span class="preview__label">{need}</span>{/if}
	</div>
	<dl>
		<div>
			<dt>Equity</dt>
			<dd>{usdOrDash(equity)}</dd>
		</div>
		<div>
			<dt>Return on equity</dt>
			<dd>{share(returns.onEquity)}</dd>
		</div>
		<div>
			<dt>Return on initial investment</dt>
			<dd>{share(returns.onInvestment)}</dd>
		</div>
	</dl>
</aside>

<style>
	.preview {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-well);
		background: var(--rt-wash);
	}
	.preview__photo {
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: var(--rt-space-5);
		overflow: hidden;
		min-height: 9rem;
		border-radius: var(--rt-radius-card);
		background: var(--rt-paper);
	}
	.preview__photo img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.preview__words {
		position: relative;
		display: flex;
		flex-direction: column;
		padding: var(--rt-space-3);
		overflow-wrap: anywhere;
	}
	.preview__words b {
		font-weight: var(--rt-weight-semibold);
	}
	.preview__words span,
	.preview__label {
		display: block;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.preview__words--photo {
		background: linear-gradient(color-mix(in srgb, black 75%, transparent), transparent);
		color: var(--rt-on-cta);
	}
	.preview__add {
		position: relative;
		padding: var(--rt-space-3);
	}
	.preview__label,
	dt {
		color: var(--rt-ink-2);
	}
	.preview__flow {
		font-size: var(--rt-h2-size);
		line-height: var(--rt-h2-line);
		font-weight: var(--rt-weight-semibold);
		font-variant-numeric: tabular-nums;
	}
	.preview__flow--up {
		color: var(--rt-up);
	}
	.preview__flow--down,
	.preview__problem {
		color: var(--rt-error);
	}
	.preview__problem {
		margin: 0;
	}
	dl {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		margin: 0;
	}
	dl div {
		display: flex;
		justify-content: space-between;
		gap: var(--rt-space-4);
	}
	dd {
		margin: 0;
		font-weight: var(--rt-weight-semibold);
		font-variant-numeric: tabular-nums;
	}
</style>
