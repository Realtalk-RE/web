<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Checkbox from '#lib/components/Toggle/Checkbox.svelte';
	import { featureOn } from '#lib/features.js';
	import { guideHref } from '#lib/guides.js';

	let { guide } = $props();

	let open = $state(false);
	let email = $state('');
	let consent = $state(false);
	let busy = $state(false);
	let error = $state('');

	const href = $derived(guideHref(guide));
	const valid = $derived(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()));

	function download() {
		const a = document.createElement('a');
		a.href = href;
		a.download = '';
		document.body.append(a);
		a.click();
		a.remove();
	}

	async function submit(event) {
		event.preventDefault();
		busy = true;
		error = '';
		try {
			const res = await fetch('/api/v1/leads/guides', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ email: email.trim(), guide: guide.id, newsletter: consent })
			});
			if (!res.ok) throw new Error();
			download();
			open = false;
		} catch {
			error = 'We couldn’t send that. Try again.';
		} finally {
			busy = false;
		}
	}
</script>

{#if !featureOn('guideEmails')}
	<Button variant="primary" size="compact" {href} download>Download the free PDF</Button>
{:else if !open}
	<Button variant="primary" size="compact" onclick={() => (open = true)}>Get the free PDF</Button>
{:else}
	<form class="gate" onsubmit={submit}>
		<Input label="Email" inputmode="email" bind:value={email} {error} />
		<Checkbox
			label="Also send me Seeing Greene, David’s free weekly email."
			bind:checked={consent}
		/>
		<Button variant="primary" size="compact" type="submit" disabled={busy || !valid}>
			Send it and download
		</Button>
	</form>
{/if}

<style>
	.gate {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		width: 100%;
	}
</style>
