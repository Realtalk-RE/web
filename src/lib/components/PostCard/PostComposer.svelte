<script>
	/**
	 * RealTalk PostComposer — canvas artboards 06 / N5, the top row of the feed card: a 40px
	 * avatar, "Ask the forum or share a deal", and a compact Post button. A Line under it.
	 * attachments (N5): toggle chips under the field, lined up with the text (40px avatar +
	 * 12px gap). Off on Wash in Ink; on in a 10% Blue wash in Blue Text. `attached` holds the
	 * ids that are on.
	 */
	import Avatar from '../Avatar/Avatar.svelte';
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';

	let {
		avatarSrc = '',
		value = $bindable(''),
		placeholder = 'Ask the forum or share a deal',
		attachments = [], // [{ id, label, icon }]
		attached = $bindable([]),
		onpost
	} = $props();

	const uid = $props.id();

	function toggle(id) {
		attached = attached.includes(id) ? attached.filter((a) => a !== id) : [...attached, id];
	}
</script>

<div class="rt-post-composer">
	<div class="rt-post-composer__row">
		<Avatar src={avatarSrc} alt="" size={40} />
		<label class="rt-post-composer__label" for="rt-composer-{uid}">Write a post</label>
		<input id="rt-composer-{uid}" class="rt-post-composer__input" {placeholder} bind:value />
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
		padding: 1.25rem 1.5rem;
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

	/* Lined up with the field: 40px avatar + 12px gap. */
	.rt-post-composer__attach {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-left: 3.25rem;
	}
	.rt-post-composer__chip {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		height: 2.5rem;
		padding: 0 0.875rem;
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
