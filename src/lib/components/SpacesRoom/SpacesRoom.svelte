<script>
	/**
	 * RealTalk SpacesRoom — the live audio room screen. One component, a `variant` prop, no
	 * separate mobile component (same split convention as PricingModal/SettingsList).
	 *
	 * mobile (canvas N7 "Room" / "Room chat"): Minimize · Share · Leave on top, the title, LIVE
	 *   with "1,284 listening · Markets · PHX", then a panel — `people`: everyone in four
	 *   columns (SpacesPerson: the host first, speakers ringed in Blue while they talk), or
	 *   `chat`: the stage strip and the chat (SpacesChat). A bottom bar over a Line holds
	 *   Request (the one cta, rule 01) and round People · React · Clip · Chat buttons; People
	 *   and Chat switch the panel and show pressed in Ink.
	 * desktop: the speaker grid beside a full listener list, with Request to speak under it.
	 *
	 * UI + presence only for now — no audio is wired up yet, this just renders whatever
	 * presence state it's given.
	 */
	import Avatar from '../Avatar/Avatar.svelte';
	import LiveIndicator from '../LiveIndicator/LiveIndicator.svelte';
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';
	import SpacesPerson from './SpacesPerson.svelte';
	import SpacesChat from './SpacesChat.svelte';

	let {
		variant = 'mobile', // 'desktop' | 'mobile'
		title = '',
		live = true,
		listenerCount = 0,
		topic = '', // mobile: e.g. "Markets · PHX"
		speakers = [], // [{ id, src, alt, name, role, initials?, speaking? }] role: 'host' | 'speaker'
		listeners = [], // [{ id, src, alt, name, requested? }]
		panel = $bindable('people'), // mobile: 'people' | 'chat'
		messages = [], // mobile chat: [{ id, handle, time, src, text }]
		draft = $bindable(''),
		canRequestToSpeak = true,
		requested = false,
		onrequesttospeak,
		onleave,
		onminimize,
		onshare,
		onreact,
		onclip,
		onsend
	} = $props();

	const people = $derived([
		...speakers,
		...listeners.map((listener) => ({
			...listener,
			role: listener.requested ? 'requested' : 'listener'
		}))
	]);
	const stage = $derived(people.slice(0, 5));
</script>

{#if variant === 'mobile'}
	<div class="rt-spaces-room rt-spaces-room--mobile">
		<div class="rt-spaces-room__bar">
			<Button
				variant="ghost"
				size="compact"
				shape="circle"
				aria-label="Minimize"
				onclick={onminimize}
			>
				<Icon name="chevron-down" size={22} />
			</Button>
			<span class="rt-spaces-room__bar-end">
				<Button variant="ghost" size="compact" shape="circle" aria-label="Share" onclick={onshare}>
					<Icon name="share" size={20} />
				</Button>
				<Button variant="tertiary" size="small" onclick={onleave}>Leave</Button>
			</span>
		</div>

		<header class="rt-spaces-room__head" class:rt-spaces-room__head--chat={panel === 'chat'}>
			<h1 class="rt-spaces-room__title">{title}</h1>
			<p class="rt-spaces-room__status">
				{#if live}<LiveIndicator />{/if}
				{listenerCount.toLocaleString('en-US')} listening{topic ? ` · ${topic}` : ''}
			</p>
		</header>

		{#if panel === 'chat'}
			<SpacesChat
				{stage}
				more={Math.max(0, listenerCount - stage.length)}
				{messages}
				bind:draft
				{onsend}
			/>
		{:else}
			<div class="rt-spaces-room__people">
				{#each people as person (person.id)}
					<SpacesPerson {...person} />
				{/each}
			</div>
		{/if}

		<footer class="rt-spaces-room__controls">
			{#if canRequestToSpeak}
				<span class="rt-spaces-room__request">
					<Button variant="primary" disabled={requested} onclick={onrequesttospeak}>
						<Icon name="mic" size={20} />{requested ? 'Requested' : 'Request'}
					</Button>
				</span>
			{/if}
			<Button
				variant={panel === 'people' ? 'secondary' : 'tertiary'}
				shape="circle"
				aria-label="People"
				aria-pressed={panel === 'people'}
				onclick={() => (panel = 'people')}
			>
				<Icon name="people" size={22} />
			</Button>
			<Button variant="tertiary" shape="circle" aria-label="React" onclick={onreact}>
				<Icon name="heart" size={22} />
			</Button>
			<Button
				variant="tertiary"
				shape="circle"
				aria-label="Clip the last 30 seconds"
				onclick={onclip}
			>
				<Icon name="clip" size={22} />
			</Button>
			<Button
				variant={panel === 'chat' ? 'secondary' : 'tertiary'}
				shape="circle"
				aria-label="Chat"
				aria-pressed={panel === 'chat'}
				onclick={() => (panel = 'chat')}
			>
				<Icon name="reply" size={22} />
			</Button>
		</footer>
	</div>
{:else}
	<div class="rt-spaces-room rt-spaces-room--desktop">
		<header class="rt-spaces-room__header">
			<div class="rt-spaces-room__header-text">
				{#if live}<LiveIndicator />{/if}
				<h1 class="rt-spaces-room__title">{title}</h1>
				<p class="rt-spaces-room__listener-count">{listenerCount.toLocaleString()} listening</p>
			</div>
			<Button variant="tertiary" onclick={onleave}>Leave</Button>
		</header>

		<div class="rt-spaces-room__layout">
			<div class="rt-spaces-room__speakers">
				{#each speakers as speaker (speaker.id)}
					<div class="rt-spaces-room__speaker">
						<Avatar src={speaker.src} seed={speaker.name} alt={speaker.alt ?? speaker.name} size={64} />
						<span class="rt-spaces-room__speaker-name">{speaker.name}</span>
						<span class="rt-spaces-room__speaker-role"
							>{speaker.role === 'host' ? 'Host' : 'Speaker'}</span
						>
					</div>
				{/each}
			</div>

			<aside class="rt-spaces-room__listeners">
				<p class="rt-spaces-room__listeners-label">Listening ({listenerCount.toLocaleString()})</p>
				<div class="rt-spaces-room__listeners-list">
					{#each listeners as listener (listener.id)}
						<div class="rt-spaces-room__listener">
							<Avatar src={listener.src} seed={listener.name} alt={listener.alt ?? listener.name} size={32} />
							<span>{listener.name}</span>
						</div>
					{/each}
				</div>
				{#if canRequestToSpeak}
					<Button variant="primary" disabled={requested} onclick={onrequesttospeak}>
						{requested ? 'Requested' : 'Request to speak'}
					</Button>
				{/if}
			</aside>
		</div>
	</div>
{/if}

<style>
	.rt-spaces-room {
		display: flex;
		flex-direction: column;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	/* Mobile — N7. Fills its screen; the panel takes the room between the head and the bar. */
	.rt-spaces-room--mobile {
		height: 100%;
		min-height: 0;
		background: var(--rt-screen);
	}

	.rt-spaces-room__bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.5rem 0.75rem 0;
	}
	.rt-spaces-room__bar-end {
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}

	.rt-spaces-room__head {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
		padding: 0.25rem 1.25rem 0;
	}
	.rt-spaces-room__title {
		margin: 0;
		font-weight: 600;
	}
	/* The room's title as drawn: 24 / 30 over the people; Title over the chat. */
	.rt-spaces-room--mobile .rt-spaces-room__title {
		font-size: 1.5rem;
		line-height: 1.875rem;
		letter-spacing: -0.02em;
	}
	.rt-spaces-room--mobile .rt-spaces-room__head--chat .rt-spaces-room__title {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-spaces-room__status {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-spaces-room__people {
		flex: 1;
		min-height: 0;
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		align-content: start;
		gap: 1.125rem 0.5rem;
		padding: 1.25rem;
		overflow-y: auto;
	}

	.rt-spaces-room__controls {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 0.5rem;
		padding: 0.75rem 1rem 2.125rem;
		border-top: 1px solid var(--rt-line);
		background: var(--rt-screen);
	}
	/* The row is drawn for the canvas's 390px phone (Request + four 48px buttons fill it
	   exactly). On anything narrower, tighten the gaps and side padding so it still fits. */
	@media (max-width: 389px) {
		.rt-spaces-room__controls {
			gap: 0.375rem;
			padding-left: 0.75rem;
			padding-right: 0.75rem;
		}
	}
	/* Request on the left, the round buttons pushed right. */
	.rt-spaces-room__request {
		display: flex;
		margin-right: auto;
	}

	/* Desktop */
	.rt-spaces-room--desktop {
		gap: 1.25rem;
	}

	.rt-spaces-room__header {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem;
	}
	.rt-spaces-room__header-text {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
	}
	.rt-spaces-room--desktop .rt-spaces-room__title {
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}
	.rt-spaces-room__listener-count {
		margin: 0;
		font-size: var(--rt-meta-size);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}

	.rt-spaces-room__layout {
		display: grid;
		grid-template-columns: 1fr 16rem;
		gap: 1.5rem;
		align-items: start;
	}

	.rt-spaces-room__speakers {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(5.5rem, 1fr));
		gap: 1.25rem;
		padding: 1.25rem;
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}
	.rt-spaces-room__speaker {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.375rem;
		text-align: center;
	}
	.rt-spaces-room__speaker-name {
		font-size: var(--rt-body-size);
		font-weight: 600;
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink);
	}
	.rt-spaces-room__speaker-role {
		font-size: var(--rt-meta-size);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}

	.rt-spaces-room__listeners {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 1.25rem;
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}
	.rt-spaces-room__listeners-label {
		margin: 0;
		font-size: var(--rt-meta-size);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	.rt-spaces-room__listeners-list {
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
		max-height: 20rem;
		overflow-y: auto;
	}
	.rt-spaces-room__listener {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-size: var(--rt-body-size);
		color: var(--rt-ink);
	}
</style>
