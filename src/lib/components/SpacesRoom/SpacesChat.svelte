<script>
	/**
	 * RealTalk SpacesChat — a live room's chat, canvas artboard N7 "Room chat". The stage as a
	 * strip of 44px faces and "+1,279" more over a Line; the newest messages at the bottom
	 * (32px avatar, handle 600 and time in meta, the words in Body); then "Say something to the
	 * room" and a cta send button. Enter sends.
	 *
	 * messages: [{ id, handle, time, src, text }]
	 */
	import Avatar from '../Avatar/Avatar.svelte';
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';
	import SpacesPerson from './SpacesPerson.svelte';

	let {
		stage = [], // [{ id, name, src, initials, speaking }]
		more = 0, // everyone else in the room
		messages = [],
		draft = $bindable(''),
		onsend
	} = $props();

	const uid = $props.id();

	function send() {
		const text = draft.trim();
		if (!text) return;
		onsend?.(text);
		draft = '';
	}
</script>

<div class="rt-spaces-chat">
	<div class="rt-spaces-chat__stage">
		{#each stage as person (person.id)}
			<SpacesPerson {...person} size={44} />
		{/each}
		{#if more}<span class="rt-spaces-chat__more">+{more.toLocaleString('en-US')}</span>{/if}
	</div>

	<ol class="rt-spaces-chat__messages" aria-label="Messages" aria-live="polite">
		{#each messages as message (message.id)}
			<li>
				<Avatar src={message.src} seed={message.handle ?? message.name} alt="" size={32} />
				<span class="rt-spaces-chat__words">
					<span class="rt-spaces-chat__who"
						><b>{message.handle}</b> <span>{message.time}</span></span
					>
					<span>{message.text}</span>
				</span>
			</li>
		{/each}
	</ol>

	<div class="rt-spaces-chat__compose">
		<label class="rt-spaces-chat__hidden" for="rt-spaces-chat-{uid}">Say something</label>
		<input
			id="rt-spaces-chat-{uid}"
			placeholder="Say something to the room"
			autocomplete="off"
			bind:value={draft}
			onkeydown={(event) => {
				if (event.key !== 'Enter') return;
				event.preventDefault();
				send();
			}}
		/>
		<Button variant="primary" shape="circle" aria-label="Send" onclick={send}>
			<Icon name="send" size={20} />
		</Button>
	</div>
</div>

<style>
	/* Grows to fill the room between its head and controls. */
	.rt-spaces-chat {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-height: 0;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	.rt-spaces-chat__stage {
		display: flex;
		align-items: center;
		gap: 0.625rem;
		padding: 0.875rem 1.25rem;
		border-bottom: 1px solid var(--rt-line);
		overflow: hidden;
	}
	.rt-spaces-chat__more {
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}

	.rt-spaces-chat__messages {
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		gap: 0.875rem;
		min-height: 0;
		margin: 0;
		padding: 0.75rem 1.25rem;
		overflow: hidden;
		list-style: none;
	}
	.rt-spaces-chat__messages li {
		display: flex;
		gap: 0.625rem;
	}
	.rt-spaces-chat__words {
		display: flex;
		flex-direction: column;
	}
	.rt-spaces-chat__who {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.rt-spaces-chat__who b {
		font-weight: 600;
	}
	.rt-spaces-chat__who span {
		color: var(--rt-ink-2);
	}

	.rt-spaces-chat__compose {
		display: flex;
		gap: 0.5rem;
		padding: 0.75rem 1rem;
	}
	.rt-spaces-chat__compose input {
		flex: 1;
		min-width: 0;
		height: 3rem;
		box-sizing: border-box;
		padding: 0 1.125rem;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		outline: none;
		font: inherit;
		color: var(--rt-ink);
	}
	.rt-spaces-chat__compose input::placeholder {
		color: var(--rt-ink-2);
	}
	.rt-spaces-chat__compose input:focus-visible {
		box-shadow: inset 0 0 0 2px var(--rt-blue);
	}
	.rt-spaces-chat__hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
	}
</style>
