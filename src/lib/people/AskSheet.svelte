<script>
	import { untrack } from 'svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SheetHeader from '#lib/components/SheetHeader/SheetHeader.svelte';
	import { POST_BODY_LIMIT, createPost, ensureProfile } from '#lib/forums/api.js';
	import { serverCategory } from '#lib/forums/channels.js';

	let { open = $bindable(false), name = '', question = '', cityCode = '', onposted } = $props();

	let body = $state('');
	let busy = $state(false);
	let error = $state('');

	const title = $derived(name ? `Ask ${name}` : 'Ask everyone');

	$effect(() => {
		if (!open) return;
		untrack(() => {
			body = question;
			error = '';
		});
	});

	async function post(event) {
		event.preventDefault();
		busy = true;
		error = '';
		try {
			await ensureProfile();
			const created = await createPost({
				category: serverCategory('general'),
				city_label: cityCode,
				sentiment: '',
				body: body.trim(),
				embed: null,
				poll: null,
				thread: []
			});
			open = false;
			onposted?.(created);
		} catch (err) {
			error = err.message;
		} finally {
			busy = false;
		}
	}
</script>

<Sheet bind:open placement="center" label={title}>
	<form class="ask" onsubmit={post}>
		<SheetHeader {title} onclose={() => (open = false)} />
		<Input
			kind="multiline"
			rows={5}
			label="Your question"
			maxlength={POST_BODY_LIMIT}
			bind:value={body}
		/>
		<p class="ask__note">
			This posts in the forums, where everyone can see it and answer. Leave out the street address.
		</p>
		{#if error}<p class="ask__error" role="alert">{error}</p>{/if}
		<Button type="submit" disabled={busy || !body.trim()}
			>{busy ? 'Posting…' : 'Post question'}</Button
		>
	</form>
</Sheet>

<style>
	.ask {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-5);
	}
	.ask__note,
	.ask__error {
		margin: 0;
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		color: var(--rt-ink-2);
	}
	.ask__error {
		color: var(--rt-error);
	}
</style>
