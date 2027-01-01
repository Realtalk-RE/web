<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SheetHeader from '#lib/components/SheetHeader/SheetHeader.svelte';
	import { REACH_OUT, daysOut, stamp } from './reminderTimes.js';
	import { addReminder } from './reminders.svelte.js';

	let { home = $bindable(null), task = REACH_OUT, href = '', onset } = $props();

	const TIMES = [
		{ days: 1, label: 'Tomorrow' },
		{ days: 3, label: 'In 3 days' },
		{ days: 7, label: 'Next week' }
	];

	let typed = $state('');
	let at = $state('');
	let picking = $state(false);
	let error = $state('');

	$effect(() => {
		if (!home) return;
		typed = task;
		at = stamp(daysOut(1));
		picking = false;
		error = '';
	});

	const close = () => (home = null);

	function remind(when) {
		const saved = addReminder({
			dealId: home.id,
			title: typed,
			place: home.title,
			href: href || `/track?home=${encodeURIComponent(home.id)}`,
			at: when
		});
		if (!saved) {
			error = typed.trim() ? 'Pick a day and time.' : 'Say what to remind you about.';
			return;
		}
		onset?.(saved);
		close();
	}
</script>

<Sheet open={!!home} placement="center" label="Set a reminder" onclose={close}>
	{#if home}
		<form
			class="remind"
			onsubmit={(event) => {
				event.preventDefault();
				remind(at);
			}}
		>
			<SheetHeader title="When should we remind you?" onclose={close} />
			<p>{home.title}</p>
			<Input label="Remind me to" bind:value={typed} error={picking ? '' : error} />
			{#if picking}
				<Input label="When" type="datetime-local" bind:value={at} {error} />
				<div class="remind__row">
					<Button variant="primary" size="compact" type="submit">Set reminder</Button>
					<Button variant="tint" size="compact" onclick={() => (picking = false)}>Back</Button>
				</div>
			{:else}
				<div class="remind__row">
					{#each TIMES as time (time.days)}
						<Button variant="tint" size="compact" onclick={() => remind(daysOut(time.days))}
							>{time.label}</Button
						>
					{/each}
					<Button variant="tint" size="compact" onclick={() => (picking = true)}>Pick a time</Button
					>
				</div>
				<div><Button variant="link" size="compact" onclick={close}>No reminder</Button></div>
			{/if}
		</form>
	{/if}
</Sheet>

<style>
	.remind {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-5);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.remind p {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.remind__row {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
</style>
