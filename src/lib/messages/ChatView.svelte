<script>
	import { onMount, tick } from 'svelte';
	import { page } from '$app/state';
	import Avatar from '#lib/components/Avatar/Avatar.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import ConfirmDialog from '#lib/components/ConfirmDialog/ConfirmDialog.svelte';
	import DealCard from '#lib/components/DealCard/DealCard.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import ReportButton from '#lib/forums/ReportButton.svelte';
	import { fullTime, getPublicProfile, relativeTime } from '#lib/forums/api.js';
	import { profilePath } from '#lib/nav.js';
	import { notify } from '#lib/toast/toast.svelte.js';
	import DealPicker from './DealPicker.svelte';
	import ProTitle from './ProTitle.svelte';
	import {
		SAMPLE,
		chatWith,
		listMessages,
		markRead,
		messages,
		reportMember,
		sendMessage,
		setBlocked
	} from './messages.svelte.js';
	import { greetingFor, messageProblem, messagesHref } from './model.js';

	let { handle } = $props();

	const CHECK_EVERY_MS = 20000;

	let found = $state(null);
	let missing = $state(false);
	let list = $state([]);
	let status = $state('loading');
	let draft = $state('');
	let share = $state(null);
	let error = $state('');
	let sending = $state(false);
	let picking = $state(false);
	let blocking = $state(false);
	let scroller = $state();

	const chat = $derived(chatWith(handle));
	const person = $derived(chat?.person ?? found);
	const name = $derived(person?.displayName || `@${handle}`);
	const blocked = $derived(!!chat?.blocked);

	async function toEnd() {
		await tick();
		if (scroller) scroller.scrollTop = scroller.scrollHeight;
	}

	async function load() {
		try {
			const next = await listMessages(handle);
			const grew = next.length !== list.length;
			list = next;
			status = 'ready';
			if (grew) toEnd();
			markRead(handle).catch(() => {});
		} catch {
			if (status !== 'ready') status = 'error';
		}
	}

	async function lookUp() {
		try {
			const { profile } = await getPublicProfile(handle, { limit: 1 });
			found = {
				handle: profile.handle,
				displayName: profile.displayName,
				avatarSrc: profile.avatarSrc,
				profession: profile.about?.profession ?? ''
			};
		} catch {
			missing = true;
		}
	}

	onMount(() => {
		load();
		const timer = setInterval(() => !document.hidden && load(), CHECK_EVERY_MS);
		return () => clearInterval(timer);
	});

	let asked = false;
	$effect(() => {
		if (messages.status === 'loading' || person || asked) return;
		asked = true;
		lookUp();
	});

	let greeted = false;
	$effect(() => {
		if (greeted || !person || status !== 'ready' || !page.url.searchParams.has('hello')) return;
		greeted = true;
		if (!list.length && !draft) draft = greetingFor(person);
	});

	$effect(() => {
		if (chat?.unread) markRead(handle).catch(() => {});
	});

	async function send(event) {
		event?.preventDefault();
		if (sending || !person) return;
		error = messageProblem({ body: draft, share });
		if (error) return;
		sending = true;
		try {
			const sent = await sendMessage(person, { body: draft.trim(), share });
			list = [...list, sent];
			draft = '';
			share = null;
			toEnd();
		} catch (err) {
			error = err?.message ?? 'That didn’t send. Try again.';
		} finally {
			sending = false;
		}
	}

	function onkeydown(event) {
		if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
		if (event.target.tagName !== 'TEXTAREA') return;
		event.preventDefault();
		send();
	}

	const changeBlock = (next) =>
		setBlocked(person, next).catch((err) => notify(err.message, { icon: 'info', record: false }));
</script>

<section class="chat" aria-label="Chat with {name}">
	<header class="chat__head">
		<span class="chat__back">
			<Button
				variant="ghost"
				size="compact"
				shape="circle"
				aria-label="All messages"
				href={messagesHref()}><Icon name="arrow-left" size={20} /></Button
			>
		</span>
		<Avatar src={person?.avatarSrc} seed={handle} alt="" size={40} />
		<div class="chat__who">
			<a href={profilePath(handle)}>{name}</a>
			<ProTitle profession={person?.profession} />
		</div>
		{#if person}
			<div class="chat__tools">
				<ReportButton
					kind="profile"
					id={handle}
					shown={SAMPLE || undefined}
					submit={reportMember}
					ondone={(words) => notify(words, { icon: 'check', record: false })}
				/>
				{#if !blocked}
					<Button variant="link" size="compact" onclick={() => (blocking = true)}>Block</Button>
				{/if}
			</div>
		{/if}
	</header>

	<div class="chat__messages" bind:this={scroller}>
		{#if status === 'loading'}
			<SkeletonGroup label="Loading chat" count={3}>
				<div class="chat__item"><Skeleton kind="block" width="14rem" height="2.75rem" /></div>
			</SkeletonGroup>
		{:else if status === 'error'}
			<EmptyState icon="refresh" title="This chat didn’t load" note="Try again in a moment.">
				{#snippet action()}<Button onclick={load}>Try again</Button>{/snippet}
			</EmptyState>
		{:else if missing && !person}
			<EmptyState
				icon="people"
				title="We can’t find @{handle}"
				note="Check the name and try again."
			/>
		{:else}
			{#each list as item (item.id)}
				<div class="chat__item" class:chat__item--mine={item.mine}>
					{#if item.share}
						<div class="chat__deal">
							<DealCard
								title={item.share.title}
								sub={item.share.sub}
								value={item.share.value}
								href={item.share.href}
								showImage
								image={item.share.image}
								imageAlt="Photo of {item.share.title}"
							/>
						</div>
					{/if}
					{#if item.body}<p class="chat__bubble">{item.body}</p>{/if}
					<time datetime={item.createdAt} title={fullTime(item.createdAt)}
						>{relativeTime(item.createdAt)}</time
					>
				</div>
			{:else}
				<EmptyState
					icon="chat"
					title="Say hello to {name}"
					note="This is the start of your chat."
				/>
			{/each}
		{/if}
	</div>

	{#if blocked}
		<div class="chat__blocked">
			<p>You blocked {name}. They can’t message you.</p>
			<Button variant="outline" size="compact" onclick={() => changeBlock(false)}>Unblock</Button>
		</div>
	{:else if person}
		<form class="chat__write" onsubmit={send} onkeydowncapture={onkeydown}>
			{#if share}
				<div class="chat__attached">
					<Icon name="home" size={16} />
					<span>{share.title}</span>
					<Button variant="link" size="compact" onclick={() => (share = null)}>Remove</Button>
				</div>
			{/if}
			<div class="chat__line">
				<Button
					variant="tertiary"
					shape="circle"
					size="compact"
					aria-label="Share a deal"
					onclick={() => (picking = true)}><Icon name="plus" size={20} /></Button
				>
				<div class="chat__box">
					<Input kind="multiline" rows={1} label="Write a message" bind:value={draft} {error} />
				</div>
				<Button
					type="submit"
					shape="circle"
					size="compact"
					aria-label="Send"
					disabled={sending || (!draft.trim() && !share)}><Icon name="send" size={18} /></Button
				>
			</div>
		</form>
	{/if}
</section>

<DealPicker bind:open={picking} onpick={(picked) => (share = picked)} />
<ConfirmDialog
	bind:open={blocking}
	icon="block"
	title="Block {name}?"
	message="They won’t be able to message you. You can unblock them here any time."
	confirmLabel="Block"
	onconfirm={() => changeBlock(true)}
/>

<style>
	.chat {
		display: flex;
		flex-direction: column;
		height: 100%;
		min-width: 0;
	}
	.chat__head {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		padding: var(--rt-space-3) var(--rt-space-4);
		border-bottom: 1px solid var(--rt-line);
	}
	.chat__who {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.chat__who a {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		color: var(--rt-ink);
		font-weight: var(--rt-weight-semibold);
		text-decoration: none;
	}
	.chat__who a:hover {
		text-decoration: underline;
	}
	.chat__tools {
		display: flex;
		flex: none;
	}
	.chat__messages {
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding: var(--rt-space-4);
		overflow-y: auto;
		overscroll-behavior: contain;
	}
	.chat__item {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		align-self: flex-start;
		gap: var(--rt-space-1);
		max-width: 80%;
	}
	.chat__item--mine {
		align-items: flex-end;
		align-self: flex-end;
	}
	.chat__deal {
		width: 16rem;
		max-width: 100%;
	}
	.chat__bubble {
		margin: 0;
		padding: var(--rt-space-2) var(--rt-space-4);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		overflow-wrap: anywhere;
		white-space: pre-line;
	}
	.chat__item--mine .chat__bubble {
		background: var(--rt-cta);
		color: var(--rt-on-cta);
	}
	.chat__item time,
	.chat__blocked p {
		margin: 0;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.chat__write,
	.chat__blocked {
		padding: var(--rt-space-3) var(--rt-space-4);
		border-top: 1px solid var(--rt-line);
	}
	.chat__blocked,
	.chat__attached {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	.chat__attached span {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.chat__line {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.chat__box {
		flex: 1;
		min-width: 0;
	}
	@media (min-width: 768px) {
		.chat__back {
			display: none;
		}
	}
</style>
