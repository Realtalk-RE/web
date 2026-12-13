<script>
	import Avatar from '../Avatar/Avatar.svelte';
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';
	import { defaultAvatarToken } from '../Avatar/defaultAvatar.js';

	let { options = [], selected = null, onselect, onshuffle, label = 'Choose an avatar' } = $props();
</script>

<div class="rt-avatar-picker">
	<div class="rt-avatar-picker__head">
		<span class="rt-avatar-picker__label">{label}</span>
		<Button variant="ghost" size="compact" onclick={() => onshuffle?.()}>
			<Icon name="refresh" size={16} /> Shuffle
		</Button>
	</div>
	<div class="rt-avatar-picker__grid" role="radiogroup" aria-label={label}>
		{#each options as index (index)}
			<button
				type="button"
				role="radio"
				aria-checked={selected === index}
				aria-label="Avatar {options.indexOf(index) + 1}"
				class="rt-avatar-picker__option"
				class:rt-avatar-picker__option--on={selected === index}
				onclick={() => onselect?.(index)}
			>
				<Avatar src={defaultAvatarToken(index)} size={48} />
			</button>
		{/each}
	</div>
</div>

<style>
	.rt-avatar-picker {
		display: grid;
		gap: 0.75rem;
		width: 100%;
	}

	.rt-avatar-picker__head {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.rt-avatar-picker__label {
		color: var(--rt-ink-2);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
	}

	.rt-avatar-picker__grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(3.5rem, 1fr));
		gap: 0.5rem;
		justify-items: center;
	}

	.rt-avatar-picker__option {
		display: inline-flex;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: none;
		cursor: pointer;
	}

	.rt-avatar-picker__option--on {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>
