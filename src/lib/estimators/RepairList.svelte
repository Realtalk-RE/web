<script>
	import Button from '#lib/components/Button/Button.svelte';
	import ChoiceList from '#lib/components/ChoiceList/ChoiceList.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Stepper from '#lib/components/Stepper/Stepper.svelte';
	import { REPAIRS, addJobs, quantityOf, quantityText, readRepairs, repairFor } from './repairs.js';

	let { jobs = $bindable([]), sqft } = $props();

	const FIRST_CHOICES = 5;
	const MORE = 'more';

	let showAll = $state(false);
	let typed = $state('');
	let unknown = $state.raw([]);

	const unused = $derived(REPAIRS.filter(({ id }) => !jobs.some((job) => job.id === id)));
	const choices = $derived(
		showAll || unused.length <= FIRST_CHOICES + 1
			? unused
			: [
					...unused.slice(0, FIRST_CHOICES),
					{ id: MORE, label: `${unused.length - FIRST_CHOICES} more` }
				]
	);

	function pick(id) {
		if (id === MORE) showAll = true;
		else jobs = addJobs(jobs, [{ id }]);
	}

	function add(event) {
		event.preventDefault();
		const read = readRepairs(typed);
		jobs = addJobs(jobs, read.jobs);
		unknown = read.unknown;
		typed = '';
	}

	const setQuantity = (id, qty) =>
		(jobs = jobs.map((job) => (job.id === id ? { ...job, qty } : job)));
	const remove = (id) => (jobs = jobs.filter((job) => job.id !== id));
</script>

<div class="repairs">
	<form class="repairs__ask" onsubmit={add}>
		<div class="repairs__box">
			<Input
				label="What do you want done?"
				placeholder="New roof, two bathrooms, paint"
				bind:value={typed}
			/>
		</div>
		<Button type="submit" size="compact" disabled={!typed.trim()}>Add</Button>
	</form>
	{#if unknown.length}
		<p class="repairs__note" role="status">
			We don’t have a price for {unknown.map((part) => `“${part}”`).join(', ')} yet. Try one of the jobs
			below.
		</p>
	{/if}
	{#if jobs.length}
		<ul class="repairs__jobs">
			{#each jobs as job (job.id)}
				{@const repair = repairFor(job.id)}
				<li>
					<div class="repairs__job">
						<Stepper
							size="small"
							label={repair.label}
							value={quantityOf(job, sqft)}
							min={repair.by}
							max={repair.max}
							by={repair.by}
							format={(qty) => quantityText(job.id, qty)}
							onchange={(qty) => setQuantity(job.id, qty)}
						/>
					</div>
					<Button
						variant="ghost"
						shape="circle"
						size="small"
						aria-label="Remove {repair.label}"
						onclick={() => remove(job.id)}
					>
						<Icon name="x" size={12} />
					</Button>
				</li>
			{/each}
		</ul>
	{/if}
	{#if unused.length}
		<p class="repairs__note">Tap to add</p>
		<ChoiceList label="Tap to add" size="small" options={choices} onpick={pick} />
	{/if}
</div>

<style>
	.repairs {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.repairs__ask {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.repairs__box,
	.repairs__job {
		flex: 1;
		min-width: 0;
	}
	.repairs__jobs {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.repairs__jobs li {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		border-bottom: 1px solid var(--rt-line);
	}
	.repairs__note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
