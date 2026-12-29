<script>
	import { page } from '$app/state';
	import { useClerkContext } from 'svelte-clerk';
	import Button from '#lib/components/Button/Button.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import PageSheet from '#lib/PageSheet.svelte';
	import DoorScreen from '#lib/doors/DoorScreen.svelte';
	import { readRequest } from '#lib/doors/consult.js';
	import { LIST } from '#lib/doors/links.js';
	import { loadDoors } from '#lib/doors/save.js';

	const ctx = useClerkContext();
	const houseId = $derived(page.url.searchParams.get('house'));

	let about = $state('');
	let name = $state('');
	let email = $state('');
	let phone = $state('');
	let message = $state('');
	let busy = $state(false);
	let done = $state(false);
	let problem = $state({});

	$effect(() => {
		if (!ctx.isLoaded || !houseId) return;
		loadDoors({ demo: false, userId: ctx.auth.userId ?? '' }).then(
			({ houses }) => {
				const house = houses.find(({ id }) => id === houseId);
				if (house) about = `${house.address}, ${house.city}`;
			},
			() => {}
		);
	});

	const errorOn = (field) => (problem.field === field ? problem.error : '');

	async function send() {
		if (busy) return;
		const typed = { about, name, email, phone, message };
		const read = readRequest(typed);
		problem = read.error ? read : {};
		if (read.error) return;
		busy = true;
		try {
			const res = await fetch('/portfolio/consult/send', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(typed)
			});
			if (res.ok) done = true;
			else problem = await res.json();
		} catch {
			problem = { error: 'We couldn’t send that. Try again.' };
		} finally {
			busy = false;
		}
	}
</script>

<svelte:head><title>Talk to a professional · RealTalk</title></svelte:head>

<PageSheet title="Talk to a professional" ruled={false}>
	{#if done}
		<EmptyState
			icon="check"
			title="We got your request"
			note="Someone from our team will reach out by email or phone."
		>
			{#snippet action()}<Button href={LIST}>Back to My doors</Button>{/snippet}
		</EmptyState>
	{:else}
		<DoorScreen
			title={about || 'Your whole portfolio'}
			note="Requests go to our own team. We share what you type here with them, not your loan details."
			onsubmit={send}
		>
			{#snippet top()}<Button variant="link" href={LIST}>‹ My doors</Button>{/snippet}
			{#snippet footer()}
				{#if problem.error && !problem.field}
					<p class="consult__problem" role="alert">{problem.error}</p>
				{/if}
				<Button type="submit" disabled={busy}>Send request</Button>
			{/snippet}
			<Input label="Name" autocomplete="name" error={errorOn('name')} bind:value={name} />
			<Input
				label="Email"
				type="email"
				autocomplete="email"
				error={errorOn('email')}
				bind:value={email}
			/>
			<Input
				label="Phone (optional)"
				type="tel"
				autocomplete="tel"
				error={errorOn('phone')}
				bind:value={phone}
			/>
			<Input
				kind="multiline"
				rows={4}
				label="What do you want to talk about? (optional)"
				error={errorOn('message')}
				bind:value={message}
			/>
		</DoorScreen>
	{/if}
</PageSheet>

<style>
	.consult__problem {
		flex: 1 1 100%;
		margin: 0;
		color: var(--rt-error);
	}
</style>
