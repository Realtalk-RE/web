<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';

	// Used by every calculator with a picker (Income taxes, Rehab); the title and note
	// default to the tax wording.
	let {
		types = [],
		selected = [],
		ontoggle,
		rentalFill = null,
		onfill,
		title = 'What do you have?',
		note = 'Pick everything that applies and we’ll only ask about those.'
	} = $props();

	const money = (n) => (n < 0 ? '−$' : '$') + Math.round(Math.abs(n)).toLocaleString('en-US');
</script>

<section class="types" aria-labelledby="types-title">
	<h2 id="types-title">{title || 'What do you have?'}</h2>
	<p>{note || 'Pick everything that applies and we’ll only ask about those.'}</p>
	<ul>
		{#each types as t (t.id)}
			{@const on = selected.includes(t.id)}
			<li>
				<Button
					variant={on ? 'primary' : 'outline'}
					size="compact"
					aria-pressed={on}
					onclick={() => ontoggle?.(t.id)}
				>
					{#if on}<Icon name="check" size={16} />{/if}
					{t.label}
				</Button>
			</li>
		{/each}
	</ul>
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
		gap: 0.5rem;
		width: 100%;
		margin-bottom: 0.75rem;
		padding: 1.25rem;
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
	.types p,
	.types__fill span {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	.types ul {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin: 0.25rem 0 0;
		padding: 0;
		list-style: none;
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
</style>
