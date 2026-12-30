<script>
	import Button from '#lib/components/Button/Button.svelte';
	import ChoiceList from '#lib/components/ChoiceList/ChoiceList.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';

	let {
		types = [],
		selected = [],
		ontoggle,
		rentalFill = null,
		onfill,
		adds = [],
		onadd,
		title = 'What do you have?',
		note = 'Pick everything that applies and we’ll only ask about those.'
	} = $props();

	const money = (n) => (n < 0 ? '−$' : '$') + Math.round(Math.abs(n)).toLocaleString('en-US');
</script>

<section class="types" aria-labelledby="types-title">
	<h2 id="types-title">{title || 'What do you have?'}</h2>
	<p>{note || 'Pick everything that applies and we’ll only ask about those.'}</p>
	<ChoiceList
		options={types}
		{selected}
		multiple
		label={title || 'What do you have?'}
		onpick={(id) => ontoggle?.(id)}
	/>
	{#each adds as add (add.id)}
		<div class="types__add">
			<Button variant="tint" size="compact" onclick={() => onadd?.(add.id)}>
				<Icon name="plus" size={16} />{add.add}
			</Button>
			{#if add.addNote}<span>{add.addNote}</span>{/if}
		</div>
	{/each}
	{#if rentalFill && selected.includes('rentals')}
		<div class="types__fill">
			<span>
				Your {rentalFill.count === 1 ? 'saved property' : `${rentalFill.count} saved properties`}
				{rentalFill.net < 0 ? 'lose' : 'make'} about {money(Math.abs(rentalFill.net))} a year on paper,
				after interest, 15% for repairs and vacancy, and depreciation.
			</span>
			<Button variant="tint" size="compact" onclick={() => onfill?.()}>
				Use my {rentalFill.count === 1 ? 'property' : 'properties'}
			</Button>
		</div>
	{/if}
</section>

<style>
	.types {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		width: 100%;
		margin-bottom: 0.75rem;
		padding: var(--rt-space-5);
		box-sizing: border-box;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1.5px var(--rt-ink);
		font-family: var(--rt-font-family);
	}
	.types h2 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink);
	}
	.types h2 + p {
		margin-top: calc(-1 * var(--rt-space-2));
	}
	.types p,
	.types__fill span,
	.types__add span {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	.types__fill {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem;
		margin-top: 0.5rem;
		padding-top: 0.75rem;
		border-top: 1px solid var(--rt-line);
	}
	.types__fill span {
		flex: 1;
		min-width: 14rem;
	}
	.types__add {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 0.75rem;
		margin-top: 0.25rem;
	}
</style>
