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
		postLabel = 'Post',
		inputLabel = 'Write a post',
		floating = false,
		onpost,
		onopen
	} = $props();

	const uid = $props.id();

	function openFromRow(event) {
		if (event.target.closest('.rt-button')) return;
		onopen?.();
	}

	function postOnEnter(event) {
		if (event.key !== 'Enter' || event.isComposing || !value.trim()) return;
		event.preventDefault();
		onpost?.();
	}

	function toggle(id) {
		attached = attached.includes(id) ? attached.filter((a) => a !== id) : [...attached, id];
	}
</script>

{#snippet postButton()}
	<Button
		variant="primary"
		size={floating ? 'large' : 'compact'}
		shape={floating ? 'pill' : 'rounded'}
		onclick={onpost}
	>{postLabel}</Button>
{/snippet}

<div class="rt-post-composer" class:rt-post-composer--floating={floating}>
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
			<label class="rt-post-composer__label" for="rt-composer-{uid}">{inputLabel}</label>
			<input
				id="rt-composer-{uid}"
				class="rt-post-composer__input"
				{placeholder}
				bind:value
				onkeydown={postOnEnter}
			/>
		{/if}
		{#if !attachments.length}{@render postButton()}{/if}
	</div>

	{#if attachments.length}
		<div class="rt-post-composer__tools">
			<div class="rt-post-composer__attach" role="group" aria-label="Attach">
				{#each attachments as item (item.id)}
					<button
						type="button"
						class="rt-post-composer__chip"
						aria-label={item.label}
						title={item.label}
						aria-pressed={attached.includes(item.id)}
						onclick={() => toggle(item.id)}
					>
						<Icon name={item.icon} size={20} />
					</button>
				{/each}
			</div>
			{@render postButton()}
		</div>
	{/if}
</div>

<style>
	.rt-post-composer {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		padding-block: var(--rt-space-3);
		padding-inline: var(--rt-container-inset, var(--rt-space-4));
		border-bottom: 1px solid var(--rt-line);
	}

	.rt-post-composer--floating {
		position: fixed;
		inset-inline: 0;
		bottom: calc(var(--rt-space-5) + env(safe-area-inset-bottom, 0px));
		z-index: var(--rt-z-floating);
		width: min(32.5rem, calc(100vw - 2 * var(--rt-gutter)));
		margin-inline: auto;
		padding: var(--rt-space-2);
		box-sizing: border-box;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
	}
	.rt-post-composer--floating :global(.rt-button) {
		padding-inline: var(--rt-space-5);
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
		gap: var(--rt-space-1);
		margin-left: calc(-1 * var(--rt-space-2));
	}
	.rt-post-composer__tools {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
		padding-left: calc(var(--rt-space-6) + var(--rt-space-2) + var(--rt-space-3));
	}
	.rt-post-composer__chip {
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: none;
		color: var(--rt-blue-text);
		cursor: pointer;
	}
	@media (hover: hover) {
		.rt-post-composer__chip:hover {
			background: var(--rt-wash);
		}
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
