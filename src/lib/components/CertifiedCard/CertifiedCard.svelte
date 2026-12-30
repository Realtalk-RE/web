<script>
	import Avatar from '../Avatar/Avatar.svelte';
	import Logo from '../Logo/Logo.svelte';

	let { name = '', avatarSrc = '', seed = '', role = '', city = '', region = '', since = '' } =
		$props();

	const uid = $props.id();

	const CODE_LENGTH = 30;
	const MAX_TILT = 8;
	const LEAVES_PER_SIDE = 13;
	const WAVE_ROWS = 40;
	const WAVE_GAP = 10;

	const leaves = Array.from({ length: LEAVES_PER_SIDE * 2 }, (_, i) => {
		const side = i < LEAVES_PER_SIDE ? 1 : -1;
		return { side, angle: side * (170 - (i % LEAVES_PER_SIDE) * 12.5) };
	});
	const waves = Array.from({ length: WAVE_ROWS }, (_, row) => row * WAVE_GAP);

	const month = $derived(
		since
			? new Date(since).toLocaleDateString('en-US', {
					month: 'long',
					year: 'numeric',
					timeZone: 'UTC'
				})
			: ''
	);

	const code = (...parts) =>
		parts
			.filter(Boolean)
			.map((part) =>
				part
					.normalize('NFD')
					.replace(/[^A-Za-z0-9 ]/g, '')
					.trim()
					.replace(/\s+/g, '<')
					.toUpperCase()
			)
			.join('<<')
			.padEnd(CODE_LENGTH, '<')
			.slice(0, CODE_LENGTH);

	const codeLines = $derived([
		code('RTRE', name, role),
		code([city, region].filter(Boolean).join(' '), month)
	]);

	let tilt = $state({ x: 0, y: 0 });

	function lean(event) {
		if (event.pointerType !== 'mouse') return;
		const box = event.currentTarget.getBoundingClientRect();
		tilt = {
			x: (0.5 - (event.clientY - box.top) / box.height) * MAX_TILT,
			y: ((event.clientX - box.left) / box.width - 0.5) * MAX_TILT
		};
	}
	const settle = () => (tilt = { x: 0, y: 0 });
</script>

<div class="rt-certified" role="presentation" onpointermove={lean} onpointerleave={settle}>
	<section
		class="rt-certified__card"
		aria-label="RealTalk certified"
		style:--rt-tilt-x="{tilt.x}deg"
		style:--rt-tilt-y="{tilt.y}deg"
	>
		<svg class="rt-certified__waves" viewBox="0 0 272 384" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
			{#each waves as y (y)}
				<path d="M-8 {y}q12 -7 24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0t24 0" />
			{/each}
		</svg>

		<div class="rt-certified__top">
			<span class="rt-certified__brand"><Logo kind="lockup" tone="blue" size={17} /></span>
			{#if role}<b>{role}</b>{/if}
		</div>

		<svg class="rt-certified__seal" viewBox="0 0 180 180" aria-hidden="true">
			<defs>
				<path id="rt-certified-ring-{uid}" d="M90 162a72 72 0 1 1 0 -144a72 72 0 1 1 0 144" />
				<linearGradient id="rt-certified-foil-{uid}" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stop-color="var(--rt-map-ramp-2)" />
					<stop offset="0.5" stop-color="var(--rt-gold-1)" />
					<stop offset="1" stop-color="var(--rt-on-cta)" />
				</linearGradient>
			</defs>
			<circle class="rt-certified__ring" cx="90" cy="90" r="88" />
			<text class="rt-certified__motto">
				<textPath href="#rt-certified-ring-{uid}" textLength="444" lengthAdjust="spacing"
					>REALTALK CERTIFIED • THE GOLDEN RULE •</textPath
				>
			</text>
			{#each leaves as leaf (leaf.angle)}
				<path
					class="rt-certified__leaf"
					d="M0 0c4 -3 9 -3 12 1c-4 3 -9 3 -12 -1z"
					transform="rotate({leaf.angle} 90 90) translate(90 32) rotate({leaf.side > 0 ? 215 : -35})"
				/>
				<path
					class="rt-certified__leaf"
					d="M0 0c4 -3 9 -3 12 1c-4 3 -9 3 -12 -1z"
					transform="rotate({leaf.angle} 90 90) translate(90 32) rotate({leaf.side > 0 ? 145 : 35})"
				/>
			{/each}
			<g
				transform="translate(67 62) scale(0.088)"
				fill="none"
				stroke="url(#rt-certified-foil-{uid})"
				stroke-linecap="round"
				stroke-linejoin="round"
			>
				<path
					d="M466 422V144L255 1L37 144V427H137V549L374 427H466Z"
					stroke-width="71"
				/>
				<path d="M144 213H359M144 302H252" stroke-width="45" />
			</g>
		</svg>

		<div class="rt-certified__who">
			<span class="rt-certified__face"><Avatar src={avatarSrc} seed={seed || name} stock={false} size={40} /></span>
			<div class="rt-certified__words">
				<b>{name}</b>
				<span>{[role, city].filter(Boolean).join(' · ')}</span>
			</div>
		</div>
		{#if month}<p class="rt-certified__since">Certified since {month}</p>{/if}
		<div class="rt-certified__code" aria-hidden="true">
			{#each codeLines as line, i (i)}
				<span style:--rt-code-length={CODE_LENGTH}>
					{#each line as letter, at (at)}<i>{letter}</i>{/each}
				</span>
			{/each}
		</div>
	</section>
</div>

<style>
	.rt-certified {
		perspective: 60rem;
		width: 100%;
		max-width: 17rem;
	}
	.rt-certified__card {
		position: relative;
		isolation: isolate;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		aspect-ratio: 17 / 24;
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-card);
		corner-shape: var(--rt-corner-shape);
		background: linear-gradient(
			160deg,
			color-mix(in srgb, var(--rt-cta) 84%, var(--rt-on-cta)),
			var(--rt-cta) 45%,
			var(--rt-map-ramp-end)
		);
		box-shadow: 0 1.25rem 2.5rem color-mix(in srgb, var(--rt-cta) 24%, transparent);
		color: var(--rt-on-cta);
		font-family: var(--rt-font-family);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
	}
	b {
		font-weight: 600;
	}
	.rt-certified__waves {
		position: absolute;
		inset: 0;
		z-index: -1;
		width: 100%;
		height: 100%;
		fill: none;
		stroke: var(--rt-on-cta);
		stroke-opacity: 0.16;
	}
	.rt-certified__top {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.rt-certified__brand :global(.rt-logo--lockup) {
		color: var(--rt-on-cta);
	}
	.rt-certified__seal {
		flex: 1;
		min-height: 0;
		width: 100%;
	}
	.rt-certified__ring {
		fill: none;
		stroke: var(--rt-on-cta);
		stroke-width: 1.5;
	}
	.rt-certified__motto {
		fill: var(--rt-on-cta);
		font-size: var(--rt-paragraph-small-size);
		letter-spacing: 0;
		font-weight: 600;
	}
	.rt-certified__leaf {
		fill: var(--rt-on-cta);
	}
	.rt-certified__who {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.rt-certified__face {
		display: flex;
		border-radius: 50%;
		box-shadow: 0 0 0 2px var(--rt-on-cta);
	}
	.rt-certified__words {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.rt-certified__words > * {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.rt-certified__since {
		margin: 0;
	}
	.rt-certified__code {
		display: flex;
		flex-direction: column;
		padding-top: var(--rt-space-2);
		border-top: 1px solid color-mix(in srgb, var(--rt-on-cta) 32%, transparent);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: 0;
	}
	.rt-certified__code span {
		display: grid;
		grid-template-columns: repeat(var(--rt-code-length), minmax(0, 1fr));
	}
	.rt-certified__code i {
		font-style: normal;
		font-weight: 600;
		text-align: center;
	}
	@media (prefers-reduced-motion: no-preference) {
		.rt-certified__card {
			transform: rotateX(var(--rt-tilt-x)) rotateY(var(--rt-tilt-y));
			transition: transform var(--rt-motion-slow) var(--rt-motion-ease-out);
		}
	}
</style>
