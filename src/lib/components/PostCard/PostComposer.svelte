<script>
	import Avatar from '../Avatar/Avatar.svelte';
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';

	let {
		avatarSrc = '',
		avatarSeed = '',
		value = $bindable(''),
		placeholder = 'Ask the forum or share a deal',
		attachments = [],
		attached = $bindable([]),
		onpost,
		onopen
	} = $props();

	const uid = $props.id();

	function openFromRow(event) {
		if (event.target.closest('.rt-button')) return;
		onopen?.();
	}

	function toggle(id) {
		attached = attached.includes(id) ? attached.filter((a) => a !== id) : [...attached, id];
	}
</script>

<div class="rt-post-composer">
	<div
		class="rt-post-composer__row"
		class:rt-post-composer__row--opens={onopen}
		onclick={onopen ? openFromRow : undefined}
		role="presentation"
	>
		<Avatar src={avatarSrc} seed={avatarSeed} alt="" size={40} />
		{#if onopen}
			<button type="button" class="rt-post-composer__input rt-post-composer__open" onclick={onopen}>
				{placeholder}
			</button>
		{:else}
			<label class="rt-post-composer__label" for="rt-composer-{uid}">Write a post</label>
			<input id="rt-composer-{uid}" class="rt-post-composer__input" {placeholder} bind:value />
		{/if}
		<Button variant="primary" size="compact" onclick={onpost}>Post</Button>
	</div>

	{#if attachments.length}
		<div class="rt-post-composer__attach" role="group" aria-label="Attach">
			{#each attachments as item (item.id)}
				<button
					type="button"
					class="rt-post-composer__chip"
					aria-pressed={attached.includes(item.id)}
					onclick={() => toggle(item.id)}
				>
					<Icon name={item.icon} size={16} />{item.label}
				</button>
			{/each}
		</div>
	{/if}
</div>

<style>
	.rt-post-composer {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: var(--rt-space-5) 1.5rem;
		border-bottom: 1px solid var(--rt-line);
	}

	.rt-post-composer__row {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.rt-post-composer__label {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
	}

	.rt-post-composer__input {
		flex: 1;
		min-width: 0;
		height: 2.75rem;
		padding: 0;
		border: 0;
		outline: none;
		background: transparent;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.rt-post-composer__input::placeholder {
		color: var(--rt-ink-2);
	}
	.rt-post-composer__row--opens {
		cursor: text;
	}
	.rt-post-composer__open {
		text-align: left;
		color: var(--rt-ink-2);
		cursor: text;
	}
	.rt-post-composer__open:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
		border-radius: var(--rt-radius-pill);
	}

	.rt-post-composer__attach {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-left: var(--rt-space-7);
	}
	.rt-post-composer__chip {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		height: 2.5rem;
		padding: 0 var(--rt-space-4);
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		cursor: pointer;
	}
	.rt-post-composer__chip[aria-pressed='true'] {
		background: color-mix(in srgb, var(--rt-blue) 10%, transparent);
		color: var(--rt-blue-text);
	}
	.rt-post-composer__chip:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>
