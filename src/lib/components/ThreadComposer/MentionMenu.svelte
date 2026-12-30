<script>
	import Avatar from '../Avatar/Avatar.svelte';

	let { field, search, open = $bindable(false) } = $props();

	const WAIT_MS = 150;
	const TYPED_HANDLE = /(?:^|[^\w@])@(\w{0,30})$/;
	const uid = $props.id();

	let typed = $state(null);
	let people = $state([]);
	let searched = $state(null);
	let active = $state(0);
	let list = $state();

	const nobody = $derived(!!typed && searched === typed && !people.length);
	const showing = $derived(typed !== null && (people.length > 0 || nobody));

	$effect(() => {
		open = showing;
	});

	$effect(() => {
		const words = typed;
		if (words === null) return;
		let stale = false;
		const timer = setTimeout(async () => {
			const found = await search(words).catch(() => null);
			if (stale) return;
			people = found ?? [];
			searched = found ? words : null;
			active = 0;
		}, WAIT_MS);
		return () => {
			stale = true;
			clearTimeout(timer);
		};
	});

	$effect(() => {
		if (!field) return;
		const listeners = {
			input: readTyped,
			click: readTyped,
			keyup: (event) => event.key.startsWith('Arrow') && !showing && readTyped(),
			keydown: steer,
			blur: closeOnNextClick,
			focus: stayOpen
		};
		for (const [name, run] of Object.entries(listeners)) field.addEventListener(name, run);
		return () => {
			for (const [name, run] of Object.entries(listeners)) field.removeEventListener(name, run);
			stayOpen();
		};
	});

	$effect(() => {
		if (!field || !showing) return;
		field.setAttribute('aria-controls', `rt-mentions-${uid}`);
		if (people.length) field.setAttribute('aria-activedescendant', `rt-mention-${uid}-${active}`);
		return () => {
			field.removeAttribute('aria-controls');
			field.removeAttribute('aria-activedescendant');
		};
	});

	$effect(() => {
		if (showing) list?.children[active]?.scrollIntoView({ block: 'nearest' });
	});

	function readTyped() {
		const caret = field.selectionStart;
		const match =
			caret === field.selectionEnd ? TYPED_HANDLE.exec(field.value.slice(0, caret)) : null;
		if (match) typed = match[1].toLowerCase();
		else close();
	}

	function close() {
		typed = null;
		people = [];
		searched = null;
	}

	function closeOnNextClick() {
		document.addEventListener('click', close, { once: true });
	}

	function stayOpen() {
		document.removeEventListener('click', close);
	}

	function choose(person) {
		const caret = field.selectionStart;
		const after = field.value.slice(caret);
		const rest = /^\w*/.exec(after)[0].length;
		const space = /^\s/.test(after.slice(rest)) ? '' : ' ';
		field.focus();
		field.setRangeText(`@${person.handle}${space}`, caret - typed.length - 1, caret + rest, 'end');
		field.dispatchEvent(new Event('input', { bubbles: true }));
		close();
	}

	function steer(event) {
		if (!showing || event.isComposing) return;
		const steps = { ArrowDown: 1, ArrowUp: -1 };
		if (event.key === 'Escape') close();
		else if (!people.length || event.metaKey || event.ctrlKey) return;
		else if (event.key in steps)
			active = (active + steps[event.key] + people.length) % people.length;
		else if (event.key === 'Enter' || event.key === 'Tab') choose(people[active]);
		else return;
		event.preventDefault();
		event.stopPropagation();
	}
</script>

{#if showing}
	<div class="rt-mentions">
		{#if people.length}
			<ul bind:this={list} id="rt-mentions-{uid}" role="listbox" aria-label="People to tag">
				{#each people as person, index (person.handle)}
					<li
						id="rt-mention-{uid}-{index}"
						class="rt-mentions__person"
						class:rt-mentions__person--on={index === active}
						role="option"
						aria-selected={index === active}
						onpointerenter={() => (active = index)}
						onmousedown={(event) => event.preventDefault()}
						onclick={() => choose(person)}
					>
						<Avatar src={person.avatarSrc} seed={person.handle} alt="" size={40} />
						<span class="rt-mentions__words">
							<b>{person.name || person.handle}</b>
							<span>{[`@${person.handle}`, person.note].filter(Boolean).join(' · ')}</span>
						</span>
					</li>
				{/each}
			</ul>
		{:else}
			<p id="rt-mentions-{uid}" role="status">Nobody named “{typed}”.</p>
		{/if}
	</div>
{/if}

<style>
	.rt-mentions {
		overflow: hidden;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
	}
	.rt-mentions ul {
		max-height: 17rem;
		margin: 0;
		padding: var(--rt-space-1);
		overflow-y: auto;
		overscroll-behavior: contain;
		list-style: none;
	}
	.rt-mentions p {
		margin: 0;
		padding: var(--rt-space-4);
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.rt-mentions__person {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		padding: var(--rt-space-2) var(--rt-space-3);
		border-radius: var(--rt-radius-control);
		cursor: pointer;
	}
	.rt-mentions__person--on {
		background: var(--rt-wash);
	}
	.rt-mentions__words {
		display: flex;
		flex-direction: column;
		min-width: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.rt-mentions__words > * {
		overflow: hidden;
		font-weight: 600;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.rt-mentions__words span {
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-regular);
	}
</style>
