<script>
	import Avatar from '../Avatar/Avatar.svelte';
	/**
	 * RealTalk LiveRoom — canvas N0 "Live · in the bar". The live-room pill that leads the
	 * markets strip: the host's initials and two listener faces (36px, each tucked under the one
	 * before it), a white LIVE badge, "+1.2k · title", and a waveform — on the cta fill with
	 * white text in both modes. It is a link, not a second filled button (rule 01).
	 * `full` stretches it to the row and truncates the title (the mobile bar, N6). `onclick`
	 * mirrors the Swift `action` / Kotlin `onClick`: when set, the tap is handled in place.
	 *
	 * The LIVE pill is Error red with a blinking dot — the one place red means something other
	 * than an error, at the owner's call (2026-11-12); everything else stays rule 02. The dot
	 * holds still under prefers-reduced-motion.
	 * A title too long for the pill scrolls like a music player's now-playing line: it holds,
	 * glides left until its end shows, holds, and glides back, edges faded. Short titles sit
	 * still. The waveform sits at the far right end of a `full` pill.
	 */
	let {
		host = '',
		initials = '',
		avatars = [],
		count = '',
		title = '',
		href = '#',
		full = false,
		external = false, // the room lives off-site (a YouTube stream): open it in a new tab
		onclick // optional: handle the tap in place (e.g. open the room in a dock) instead of following href
	} = $props();

	// How far the title overflows its box, in px (0 when it fits). Drives the scroll.
	let box = $state();
	let line = $state();
	let overflow = $state(0);
	$effect(() => {
		if (!box || !line) return;
		const measure = () => (overflow = Math.max(0, Math.ceil(line.scrollWidth - box.clientWidth)));
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(box);
		observer.observe(line);
		return () => observer.disconnect();
	});
	// ~40px a second while moving, plus the holds at each end.
	const duration = $derived(Math.max(8, (overflow / 40) * 2 + 5));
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
			<!-- The initials disc and LIVE badge are drawn in light Ink on white in both modes. -->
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
		class:rt-live-room__text--scroll={overflow > 0}
		bind:this={box}
		style:--rt-live-room-shift="-{overflow}px"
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

	/* Too long to fit: hold, glide to the end, hold, glide back — edges faded. */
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
