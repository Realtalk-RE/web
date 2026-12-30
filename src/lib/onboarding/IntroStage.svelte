<script>
	import { prefersReducedMotion } from 'svelte/motion';
	import Avatar from '#lib/components/Avatar/Avatar.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Surface from '#lib/components/Surface/Surface.svelte';
	import Tag from '#lib/components/Tag/Tag.svelte';
	import { formatValue } from '#lib/components/Calculator/calculators.js';
	import {
		BEATS,
		HOME,
		LAST_BEAT,
		OWNER,
		SCENE_LABEL,
		STORY,
		afterBeat,
		numbersFor
	} from './introScene.js';

	const numbers = numbersFor(HOME);

	let stage = $state();
	let beat = $state(0);
	let paused = $state(false);
	let inView = $state(false);
	let pageVisible = $state(true);

	const still = $derived(prefersReducedMotion.current);
	const shown = $derived(still ? LAST_BEAT : beat);
	const playing = $derived(!still && !paused && inView && pageVisible);

	$effect(() => {
		const observer = new IntersectionObserver(
			(entries) => (inView = entries.at(-1).isIntersecting)
		);
		observer.observe(stage);
		return () => observer.disconnect();
	});

	$effect(() => {
		if (!playing) return;
		const timer = setTimeout(() => (beat = afterBeat(beat)), BEATS[beat].hold);
		return () => clearTimeout(timer);
	});
</script>

<svelte:document onvisibilitychange={() => (pageVisible = !document.hidden)} />

<div class="intro" class:intro--still={still}>
	<div
		class="intro__stage"
		data-beat={BEATS[shown].id}
		role="img"
		aria-label={SCENE_LABEL}
		bind:this={stage}
	>
		<svg class="intro__map" viewBox="0 0 480 340" preserveAspectRatio="xMidYMid slice">
			<path class="intro__park" d="M0 0h118v92l-64 26L0 104Z" />
			<path class="intro__park" d="M318 236l92-34 70 22v116H318Z" />
			<path class="intro__water" d="M-10 262C80 232 120 288 208 262S330 150 490 162" />
			<path
				class="intro__street"
				d="M-10 60H490M-10 206H490M-10 306H490M70-10V350M196-10V350M336-10V350M444-10V350"
			/>
			<path class="intro__road" d="M-10 130H490M270-10V350M-10 350L210 130 350-10" />
		</svg>

		<span class="intro__dot intro__dot--one"></span>
		<span class="intro__dot intro__dot--two"></span>
		<span class="intro__dot intro__dot--three"></span>
		<span class="intro__pin">{HOME.pin}</span>

		<div class="intro__news">
			<Surface fill padded={false}>
				<div class="intro__story">
					<Tag kind="city" size="plain" label={STORY.city} />
					<b class="intro__headline">{STORY.title}</b>
					<span class="intro__dek">{STORY.dek}</span>
					<span class="intro__meta intro__meta--foot">{STORY.meta}</span>
				</div>
			</Surface>
		</div>

		<div class="intro__deal">
			<Surface padded={false}>
				<div class="intro__home">
					<img class="intro__photo" src={HOME.image} alt="" />
					<span class="intro__words">
						<b>{HOME.kind}</b>
						<span class="intro__meta">{HOME.city} · {formatValue(HOME.price)}</span>
					</span>
					<Tag label="Example" />
				</div>
				<div class="intro__receipt">
					<div class="intro__clip">
						<div class="intro__lines">
							{#each numbers.lines as line, i (line.label)}
								<span class="intro__line" style:--i={i}>
									<span class="intro__soft">{line.label}</span>
									<span>{line.value}</span>
								</span>
							{/each}
							<span class="intro__line intro__line--total" style:--i={numbers.lines.length}>
								<b>Left each month</b>
								<b class="intro__left">{numbers.left}</b>
							</span>
						</div>
					</div>
				</div>
			</Surface>
		</div>

		<div class="intro__owner">
			<Surface padded={false}>
				<div class="intro__reply">
					<Avatar src={OWNER.image} alt="" size={40} />
					<span class="intro__words">
						<b>{OWNER.name}</b>
						<span>{OWNER.says}</span>
					</span>
				</div>
			</Surface>
		</div>
	</div>

	<div class="intro__foot">
		<ul class="intro__parts">
			{#each BEATS as part, i (part.id)}
				<li class="intro__part" class:intro__part--on={still || i === shown}>
					<Icon name={part.icon} size={20} />
					{part.label}
				</li>
			{/each}
		</ul>
		{#if !still}
			<Button
				variant="ghost-quiet"
				shape="circle"
				aria-label={paused ? 'Play the example' : 'Pause the example'}
				onclick={() => (paused = !paused)}
			>
				<Icon name={paused ? 'play' : 'pause'} size={20} />
			</Button>
		{/if}
	</div>
</div>

<style>
	.intro {
		--intro-inset: var(--rt-space-4);
		--intro-home: 5rem;
		--intro-photo: 3.5rem;
		--intro-line: 2rem;
		--intro-total: 3rem;
		--intro-story-gap: var(--rt-space-2);
		--intro-height: 21.25rem;
		--intro-card: calc(100% - 2 * var(--intro-inset));
		--intro-travel: calc(var(--rt-motion-slow) * 2);
		--intro-rest: calc(var(--intro-height) - var(--intro-home) - var(--intro-inset));
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		width: 100%;
	}
	.intro__stage {
		position: relative;
		isolation: isolate;
		overflow: hidden;
		width: 100%;
		height: var(--intro-height);
		border-radius: var(--rt-radius-card);
		corner-shape: var(--rt-corner-shape);
		background: color-mix(in srgb, var(--rt-line) 70%, var(--rt-wash));
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		letter-spacing: var(--rt-paragraph-small-tracking);
	}
	b {
		font-weight: 600;
	}

	.intro__map {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		fill: none;
	}
	.intro__street,
	.intro__road {
		stroke: var(--rt-paper);
		stroke-width: 5;
	}
	.intro__road {
		stroke-width: 11;
	}
	.intro__water {
		stroke: color-mix(in srgb, var(--rt-blue) 16%, var(--rt-wash));
		stroke-width: 22;
	}
	.intro__park {
		fill: color-mix(in srgb, var(--rt-up) 10%, var(--rt-wash));
	}

	.intro__pin,
	.intro__dot {
		position: absolute;
		opacity: 0;
		transition:
			opacity var(--rt-motion-slow) ease-out,
			translate var(--intro-travel) var(--rt-motion-ease-out);
	}
	.intro__pin {
		left: 50%;
		top: 6.5rem;
		padding: var(--rt-space-2) var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-cta);
		box-shadow: var(--rt-shadow-raise);
		color: var(--rt-on-cta);
		font-weight: 600;
		translate: -50% -1.5rem;
	}
	.intro__dot {
		width: 0.75rem;
		height: 0.75rem;
		border-radius: 50%;
		background: var(--rt-ink-2);
		box-shadow: 0 0 0 2px var(--rt-paper);
	}
	.intro__dot--one {
		left: 20%;
		top: 3rem;
	}
	.intro__dot--two {
		left: 80%;
		top: 4rem;
	}
	.intro__dot--three {
		left: 26%;
		top: 11rem;
	}

	.intro__news,
	.intro__deal,
	.intro__owner {
		position: absolute;
		border-radius: var(--rt-radius-card);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
		transition:
			opacity var(--rt-motion-slow) ease-out,
			translate var(--intro-travel) var(--rt-motion-ease-out);
	}
	.intro__news {
		top: var(--intro-inset);
		left: var(--intro-inset);
		width: var(--intro-card);
		height: calc(var(--intro-rest) - 2 * var(--intro-inset));
		opacity: 0;
		translate: 0 -2rem;
	}
	.intro__story {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--intro-story-gap);
		height: 100%;
		padding: var(--rt-space-4);
	}
	.intro__headline {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		text-wrap: balance;
	}
	.intro__dek,
	.intro__soft,
	.intro__meta {
		color: var(--rt-ink-2);
	}
	.intro__meta {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.intro__dek {
		text-wrap: balance;
	}
	.intro__meta--foot {
		margin-top: auto;
	}

	.intro__deal {
		top: 0;
		left: var(--intro-inset);
		width: var(--intro-card);
		translate: 0 var(--intro-rest);
		transition: translate var(--intro-travel) ease-in-out;
	}
	.intro__home,
	.intro__reply {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		padding: var(--rt-space-3);
	}
	.intro__home {
		height: var(--intro-home);
	}
	.intro__photo {
		flex: none;
		width: var(--intro-photo);
		height: var(--intro-photo);
		object-fit: cover;
		border-radius: calc(var(--rt-radius-card) - var(--rt-space-3));
		corner-shape: var(--rt-corner-shape);
	}
	.intro__words {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}
	.intro__home .intro__words {
		white-space: nowrap;
	}
	.intro__receipt {
		display: grid;
		grid-template-rows: 0fr;
		transition: grid-template-rows var(--intro-travel) ease-in-out;
	}
	.intro__clip {
		min-height: 0;
		overflow: hidden;
	}
	.intro__lines {
		display: flex;
		flex-direction: column;
		padding: 0 var(--rt-space-4) var(--rt-space-4);
	}
	.intro__line {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
		height: var(--intro-line);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
		opacity: 0;
		translate: 0 0.5rem;
		transition:
			opacity var(--rt-motion) ease-out,
			translate var(--rt-motion-slow) var(--rt-motion-ease-out);
	}
	.intro__line--total {
		height: var(--intro-total);
		margin-top: var(--rt-space-1);
		border-top: 1px solid var(--rt-line);
	}
	.intro__left {
		color: var(--rt-up);
		font-size: var(--rt-h4-size);
		line-height: var(--rt-h4-line);
		letter-spacing: var(--rt-h4-tracking);
	}

	.intro__owner {
		right: var(--intro-inset);
		bottom: var(--intro-inset);
		width: calc(var(--intro-card) - var(--rt-space-5));
		opacity: 0;
		translate: 0 2rem;
	}
	.intro__reply {
		align-items: flex-start;
	}

	[data-beat='news'] .intro__news {
		opacity: 1;
		translate: 0 0;
		transition-delay: var(--rt-motion-slow);
	}
	:is([data-beat='map'], [data-beat='numbers'], [data-beat='owners'])
		:is(.intro__pin, .intro__dot) {
		opacity: 1;
		transition-delay: var(--rt-motion);
	}
	:is([data-beat='map'], [data-beat='numbers'], [data-beat='owners']) .intro__pin {
		translate: -50% 0;
	}
	:is([data-beat='numbers'], [data-beat='owners']) .intro__deal {
		translate: 0 var(--intro-inset);
	}
	:is([data-beat='numbers'], [data-beat='owners']) .intro__receipt {
		grid-template-rows: 1fr;
	}
	:is([data-beat='numbers'], [data-beat='owners']) .intro__line {
		opacity: 1;
		translate: 0 0;
		transition-delay: calc((var(--i) + 1) * var(--rt-motion-press));
	}
	[data-beat='owners'] .intro__owner {
		opacity: 1;
		translate: 0 0;
	}

	.intro__foot {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.intro__parts {
		flex: 1;
		display: flex;
		justify-content: space-between;
		gap: var(--rt-space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.intro__part {
		display: flex;
		align-items: center;
		gap: var(--rt-space-1);
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		white-space: nowrap;
		transition: color var(--rt-motion) ease-out;
	}
	.intro__part--on {
		color: var(--rt-blue-text);
	}

	@container (min-width: 26rem) {
		.intro__stage {
			--intro-card: 20rem;
		}
		.intro__pin {
			left: calc(100% - 3.25rem);
		}
		.intro__dot--one {
			left: 30%;
		}
		.intro__dot--two {
			left: 62%;
		}
		.intro__dot--three {
			left: calc(100% - 5rem);
		}
		.intro__owner {
			width: 18rem;
		}
	}

	@container (max-width: 20rem) {
		.intro__photo,
		.intro__reply > :global(.rt-avatar),
		.intro__part > :global(svg) {
			display: none;
		}
		.intro__owner {
			width: var(--intro-card);
		}
	}

	@media (max-height: 45rem), (min-width: 64rem) and (max-height: 52rem) {
		.intro {
			--intro-home: 4rem;
			--intro-photo: 2.5rem;
			--intro-line: 1.5rem;
			--intro-total: 2.5rem;
			--intro-story-gap: var(--rt-space-1);
			--intro-height: 18.5rem;
		}
	}

	.intro--still :is(.intro__pin, .intro__dot, .intro__news, .intro__deal, .intro__owner),
	.intro--still :is(.intro__receipt, .intro__line, .intro__part) {
		transition: none;
	}
</style>
