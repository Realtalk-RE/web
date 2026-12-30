<script>
	import Card from '#lib/components/Card/Card.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Select from '#lib/components/Select/Select.svelte';
	import { listPricedServices, reportPrice } from '#lib/landlord/data.js';
	import { todayISO, validatePriceReport } from '#lib/landlord/priceForm.js';

	let { zip: startingZip = '', oncancel, onsaved } = $props();

	let zip = $state(startingZip);
	let serviceLabel = $state('');
	let amount = $state('');
	let paidOn = $state(todayISO());
	let errors = $state({});
	let failure = $state('');
	let saving = $state(false);
	let pricedServices = $state([]);

	$effect(() => {
		listPricedServices().then((found) => (pricedServices = found));
	});

	const serviceId = $derived(pricedServices.find((s) => s.label === serviceLabel)?.id ?? '');

	async function submit(event) {
		event.preventDefault();
		failure = '';
		const checked = validatePriceReport({ zip, service: serviceId, amount, paidOn });
		errors = checked.errors;
		if (Object.keys(errors).length) return;
		saving = true;
		const result = await reportPrice(checked.report);
		saving = false;
		if (result.ok) onsaved?.(checked.report);
		else failure = result.error;
	}
</script>

<Card padding="var(--rt-space-5)">
	<form class="price-form" onsubmit={submit} novalidate>
		<h2 class="price-form__title">Add what you paid</h2>
		<p class="price-form__note">
			Your report stays anonymous. A price shows once three members in a zip have reported it.
		</p>
		<Input label="Zip code" inputmode="numeric" bind:value={zip} error={errors.zip ?? ''} />
		<div class="price-form__field">
			<Select
				label="Service"
				options={pricedServices.map((s) => s.label)}
				bind:value={serviceLabel}
			/>
			{#if errors.service}<p class="price-form__error" role="alert">{errors.service}</p>{/if}
		</div>
		<Input
			label="What you paid ($)"
			inputmode="decimal"
			bind:value={amount}
			error={errors.amount ?? ''}
		/>
		<Input label="Date paid (YYYY-MM-DD)" bind:value={paidOn} error={errors.paidOn ?? ''} />
		{#if failure}<p class="price-form__error" role="alert">{failure}</p>{/if}
		<div class="price-form__actions">
			<Button variant="ghost" size="compact" onclick={oncancel}>Cancel</Button>
			<Button variant="primary" size="compact" type="submit" disabled={saving}>
				{saving ? 'Saving…' : 'Add price'}
			</Button>
		</div>
	</form>
</Card>

<style>
	.price-form {
		display: grid;
		gap: var(--rt-space-4);
	}
	.price-form__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		color: var(--rt-ink);
	}
	.price-form__note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.price-form__field {
		display: grid;
		gap: var(--rt-space-2);
	}
	.price-form__error {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-error);
	}
	.price-form__actions {
		display: flex;
		justify-content: flex-end;
		gap: var(--rt-space-2);
	}
</style>
