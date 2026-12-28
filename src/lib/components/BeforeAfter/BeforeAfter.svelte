<script>
	import Icon from '../Icon/Icon.svelte';
	import Skeleton from '../Skeleton/Skeleton.svelte';

	const KEY_STEP = 5;
	const LABEL_ROOM = 24;

	let {
		before = '',
		after = '',
		beforeAlt = 'Before',
		afterAlt = 'After',
		beforeLabel = 'Before',
		afterLabel = 'After',
		ratio = '4 / 3',
		position = $bindable(50),
		loading = false
	} = $props();

	let stage = $state();
	let dragging = $state(false);

	const moveTo = (value) => (position = Math.min(100, Math.max(0, value)));

	function follow(event) {
		const box = stage.getBoundingClientRect();
		moveTo(((event.clientX - box.left) / box.width) * 100);
	}

	function grab(event) {
		if (event.pointerType === 'mouse' && event.button !== 0) return;
		dragging = true;
		stage.setPointerCapture(event.pointerId);
		follow(event);
	}

	function nudge(event) {
		const steps = {
			ArrowLeft: -KEY_STEP,
			ArrowDown: -KEY_STEP,
			ArrowRight: KEY_STEP,
			ArrowUp: KEY_STEP
		};
		if (event.key === 'Home') moveTo(0);
		else if (event.key === 'End') moveTo(100);
		else if (event.key in steps) moveTo(position + steps[event.key]);
		else return;
		event.preventDefault();
	}
</script>

{#if loading}
	<div class="rt-before-after" style:aspect-ratio={ratio}><Skeleton kind="block" /></div>
{:else}
	<div
		role="presentation"
		class="rt-before-after"
		class:rt-before-after--dragging={dragging}
		style:aspect-ratio={ratio}
		style:--position="{position}%"
		bind:this={stage}
		onpointerdown={grab}
		onpointermove={(event) => dragging && follow(event)}
		onpointerup={() => (dragging = false)}
		onpointercancel={() => (dragging = false)}
	>
		<img class="rt-before-after__photo" src={after} alt={afterAlt} loading="lazy" draggable="false" />
		<img
			class="rt-before-after__photo rt-before-after__photo--before"
			src={before}
			alt={beforeAlt}
			loading="lazy"
			draggable="false"
		/>
		<span class="rt-before-after__label" class:rt-before-after__label--hidden={position < LABEL_ROOM}
			>{beforeLabel}</span
		>
		<span
			class="rt-before-after__label rt-before-after__label--after"
			class:rt-before-after__label--hidden={position > 100 - LABEL_ROOM}>{afterLabel}</span
		>
		<div class="rt-before-after__line">
			<button
				type="button"
				class="rt-before-after__handle"
				role="slider"
				aria-label="Compare before and after"
				aria-valuemin="0"
				aria-valuemax="100"
				aria-valuenow={Math.round(position)}
				aria-valuetext="{Math.round(position)}% before"
				onkeydown={nudge}
			>
				<Icon name="chevron-left" size={18} />
				<Icon name="chevron-right" size={18} />
			</button>
		</div>
	</div>
{/if}

<style>
	.rt-before-after {
		position: relative;
		width: 100%;
		overflow: hidden;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		cursor: ew-resize;
		touch-action: pan-y;
		user-select: none;
		-webkit-user-select: none;
		font-family: var(--rt-font-family);
	}
	.rt-before-after__photo {
		position: absolute;
		inset: 0;
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		pointer-events: none;
	}
	.rt-before-after__photo--before {
		clip-path: inset(0 calc(100% - var(--position)) 0 0);
	}
	.rt-before-after__label {
		position: absolute;
		top: var(--rt-space-3);
		left: var(--rt-space-3);
		padding: var(--rt-space-1) var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		font-weight: var(--rt-weight-semibold);
		pointer-events: none;
		transition: opacity var(--rt-motion) var(--rt-motion-ease-out);
	}
	.rt-before-after__label--after {
		right: var(--rt-space-3);
		left: auto;
	}
	.rt-before-after__label--hidden {
		opacity: 0;
	}
	.rt-before-after__line {
		position: absolute;
		inset-block: 0;
		left: var(--position);
		width: 4px;
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
		translate: -50% 0;
		pointer-events: none;
	}
	.rt-before-after__handle {
		position: absolute;
		top: 50%;
		left: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 3rem;
		height: 3rem;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: var(--rt-paper);
		color: var(--rt-ink);
		box-shadow: var(--rt-shadow-raise);
		cursor: inherit;
		translate: -50% -50%;
		touch-action: none;
		pointer-events: auto;
	}
	.rt-before-after__handle:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
</style>
