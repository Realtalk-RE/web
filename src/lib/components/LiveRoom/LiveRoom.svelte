<script>
	import Avatar from '../Avatar/Avatar.svelte';

	const MARQUEE_PX_PER_SECOND = 40;
	const MARQUEE_HOLD_SECONDS = 5;
	const MARQUEE_MIN_SECONDS = 8;

	let {
		host = '',
		initials = '',
		avatars = [],
		count = '',
		title = '',
		href = '#',
		full = false,
		external = false,
		onclick
	} = $props();

	let box = $state();
	let line = $state();
	let titleOverflowPx = $state(0);
	$effect(() => {
		if (!box || !line) return;
		const measure = () => (titleOverflowPx = Math.max(0, Math.ceil(line.scrollWidth - box.clientWidth)));
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(box);
		observer.observe(line);
		return () => observer.disconnect();
	});
	const duration = $derived(Math.max(MARQUEE_MIN_SECONDS, (titleOverflowPx / MARQUEE_PX_PER_SECOND) * 2 + MARQUEE_HOLD_SECONDS));
</script>

<a
	class="rt-live-room"
	class:rt-live-room--full={full}
	{href}
	target={external ? '_blank' : undefined}
	rel={external ? 'noopener noreferrer' : undefined}
	onclick={onclick
		? (e) => {
				if (e.metaKey || e.ctrlKey || e.shiftKey) return;
				e.preventDefault();
				onclick(e);
			}
		: undefined}
	aria-label="{host} is live: {title}">
	<span class="rt-live-room__faces" aria-hidden="true">
		{#if initials}
			<span
				class="rt-live-room__face rt-live-room__face--initials"
				data-theme="light"
				style:z-index={avatars.length + 1}>{initials}</span
			>
		{/if}
		{#each avatars as src, i (i)}
			<span class="rt-live-room__face" style:z-index={avatars.length - i}
				><Avatar {src} seed={host + i} alt="" size={36} /></span
			>
		{/each}
	</span>
	<span class="rt-live-room__badge" data-theme="light"
		><span class="rt-live-room__dot"></span>LIVE</span
	>
	<span
		class="rt-live-room__text"
		class:rt-live-room__text--scroll={titleOverflowPx > 0}
		bind:this={box}
		style:--rt-live-room-shift="-{titleOverflowPx}px"
		style:--rt-live-room-duration="{duration}s"
		><span class="rt-live-room__line" bind:this={line}
			>{#if count}<b>{count}</b>{' · '}{/if}{title}</span
		></span
	>
	<svg class="rt-live-room__wave" viewBox="0 0 18 24" aria-hidden="true">
		<rect x="2" y="6" width="2" height="12" rx="1" />
		<rect x="5" y="9" width="2" height="6" rx="1" />
		<rect x="8" y="4" width="2" height="16" rx="1" />
		<rect x="11" y="8" width="2" height="8" rx="1" />
		<rect x="14" y="5" width="2" height="14" rx="1" />
	</svg>
</a>

<style>
	.rt-live-room {
		flex: none;
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		height: 2.75rem;
		box-sizing: border-box;
		padding: 0 1rem 0 0.25rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-cta);
		color: var(--rt-on-cta);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
		text-decoration: none;
		white-space: nowrap;
	}

	.rt-live-room:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-live-room--full {
		flex: 1;
		min-width: 0;
	}

	.rt-live-room__faces {
		flex: none;
		display: flex;
		align-items: center;
	}

	.rt-live-room__face {
		position: relative;
		display: flex;
		width: 2.25rem;
		height: 2.25rem;
		border-radius: 50%;
		box-shadow: 0 0 0 2px var(--rt-cta);
	}

	.rt-live-room__face + .rt-live-room__face {
		margin-left: -0.6875rem;
	}

	.rt-live-room__face--initials {
		align-items: center;
		justify-content: center;
		background: var(--rt-on-cta);
		color: var(--rt-ink);
		box-shadow: 0 0 0 2px color-mix(in srgb, var(--rt-on-cta) 85%, transparent);
		font-size: var(--rt-meta-size);
		font-weight: 600;
		letter-spacing: 0;
	}

	.rt-live-room__badge {
		flex: none;
		display: flex;
		align-items: center;
		gap: var(--rt-space-1);
		height: 1.25rem;
		padding: 0 0.5rem 0 var(--rt-space-2);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-error);
		color: var(--rt-on-cta);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		letter-spacing: 0.02em;
	}

	.rt-live-room__dot {
		width: 0.375rem;
		height: 0.375rem;
		border-radius: 50%;
		background: var(--rt-on-cta);
		animation: rt-live-room-blink var(--rt-motion-slow) ease-in-out infinite;
	}
	@keyframes rt-live-room-blink {
		0%,
		100% {
			opacity: 1;
		}
		50% {
			opacity: 0.2;
		}
	}

	.rt-live-room__text {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.rt-live-room__line {
		display: inline-block;
	}

	.rt-live-room__text--scroll {
		text-overflow: clip;
		mask-image: linear-gradient(
			to right,
			transparent,
			black 0.75rem,
			black calc(100% - 0.75rem),
			transparent
		);
	}
	.rt-live-room__text--scroll .rt-live-room__line {
		padding: 0 0.75rem;
		margin-left: -0.75rem;
		animation: rt-live-room-marquee var(--rt-live-room-duration) ease-in-out infinite;
	}
	@keyframes rt-live-room-marquee {
		0%,
		15% {
			transform: translateX(0);
		}
		45%,
		60% {
			transform: translateX(var(--rt-live-room-shift));
		}
		90%,
		100% {
			transform: translateX(0);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.rt-live-room__dot,
		.rt-live-room__text--scroll .rt-live-room__line {
			animation: none;
		}
	}

	.rt-live-room__text b {
		font-weight: 600;
	}

	.rt-live-room--full .rt-live-room__text {
		flex: 1;
	}

	.rt-live-room__wave {
		flex: none;
		width: 1.125rem;
		height: 1.125rem;
		fill: var(--rt-on-cta);
	}
</style>
