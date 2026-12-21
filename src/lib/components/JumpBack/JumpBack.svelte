<script>
	import Icon from '../Icon/Icon.svelte';
	import { fade } from 'svelte/transition';
	import SectionHead from '../SectionHead/SectionHead.svelte';
	import { JUMP_ART } from './art.js';

	let { items = [], title = 'Jump back in', ondismiss, onclear } = $props();
</script>

{#if items.length}
	<section class="rt-jump" aria-label={title}>
		<SectionHead {title} level={2} />
		<ul class="rt-jump__rail">
			{#each items as item (item.href)}
				<li class="rt-jump__item" out:fade={{ duration: 200 }}>
					<a class="rt-jump__card" href={item.href}>
						{#if JUMP_ART[item.icon]}
							<span class="rt-jump__thumb rt-jump__thumb--art">
								<img class="rt-jump__art" src={JUMP_ART[item.icon]} alt="" width="40" height="40" />
							</span>
						{:else}
							<span class="rt-jump__thumb"><Icon name={item.icon} size={20} /></span>
						{/if}
						<span class="rt-jump__text">
							<span class="rt-jump__kicker">{item.kicker}</span>
							<span class="rt-jump__title">{item.title}</span>
							{#if typeof item.progress === 'number'}
								<span
									class="rt-jump__progress"
									role="progressbar"
									aria-label={`${Math.round(item.progress * 100)}% done`}
									aria-valuemin="0"
									aria-valuemax="100"
									aria-valuenow={Math.round(item.progress * 100)}
								>
									<span class="rt-jump__progress-fill" style:width={`${item.progress * 100}%`}></span>
								</span>
							{/if}
						</span>
						<span class="rt-jump__go"><Icon name="arrow-right" size={16} /></span>
					</a>
					{#if ondismiss}
						<button
							type="button"
							class="rt-jump__close"
							aria-label={`Remove ${item.title}`}
							onclick={() => ondismiss(item)}
						>
							<Icon name="x" size={10} />
						</button>
					{/if}
				</li>
			{/each}
			{#if onclear}
				<li class="rt-jump__clear-slot">
					<button type="button" class="rt-jump__clear" onclick={onclear}>Clear all</button>
				</li>
			{/if}
		</ul>
	</section>
{/if}

<style>
	.rt-jump {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		min-width: 0;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.rt-jump__close {
		position: absolute;
		top: var(--rt-space-2);
		right: var(--rt-space-2);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1rem;
		height: 1rem;
		padding: 0;
		border: 1px solid var(--rt-line);
		border-radius: 50%;
		background: var(--rt-paper);
		color: var(--rt-ink);
		cursor: pointer;
		opacity: 0;
		transition: opacity var(--rt-motion-press) ease;
	}
	.rt-jump__item:hover .rt-jump__close,
	.rt-jump__close:focus-visible {
		opacity: 1;
	}
	@media (hover: hover) {
		.rt-jump__close:hover {
			background: var(--rt-wash);
		}
	}
	.rt-jump__close:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-jump__rail {
		display: flex;
		gap: var(--rt-space-3);
		height: fit-content;
		margin: 0;
		padding: 0;
		list-style: none;
		margin-inline: calc(-1 * var(--rt-bleed, 0rem));
		padding-inline: var(--rt-bleed, 0rem);
		scroll-padding-inline: var(--rt-bleed, 0rem);
		overflow-x: auto;
		scroll-snap-type: x proximity;
		scrollbar-width: none;
	}
	.rt-jump__rail::-webkit-scrollbar {
		display: none;
	}
	.rt-jump__item {
		position: relative;
		display: flex;
		flex: 0 0 auto;
		width: 20rem;
		max-width: 82%;
		scroll-snap-align: start;
	}
	.rt-jump__card {
		display: flex;
		flex: 1;
		align-items: center;
		gap: var(--rt-space-3);
		min-width: 0;
		min-height: 3.5rem;
		box-sizing: border-box;
		padding: var(--rt-space-3);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: inherit;
		text-decoration: none;
	}
	@media (hover: hover) {
		.rt-jump__card:hover {
			background: var(--rt-wash);
		}
	}
	.rt-jump__card:focus-visible {
		outline: 2px solid var(--rt-ink);
		outline-offset: 2px;
	}
	.rt-jump__thumb {
		display: grid;
		flex: none;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		border-radius: 0.75rem;
		background: var(--rt-wash);
		transition:
			rotate var(--rt-motion) var(--rt-motion-ease-out),
			scale var(--rt-motion) var(--rt-motion-ease-out);
	}
	.rt-jump__thumb--art {
		box-sizing: border-box;
		padding: 0.125rem;
		background: var(--rt-on-cta);
		box-shadow: var(--rt-shadow-raise);
	}
	.rt-jump__art {
		display: block;
		width: 100%;
		height: 100%;
		border-radius: 0.625rem;
		object-fit: cover;
	}
	.rt-jump__card:hover .rt-jump__thumb,
	.rt-jump__card:focus-visible .rt-jump__thumb {
		rotate: -6deg;
		scale: 1.06;
	}
	@media (prefers-reduced-motion: reduce) {
		.rt-jump__thumb {
			transition: none;
		}
	}
	.rt-jump__text {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
	}
	.rt-jump__kicker {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-jump__title {
		overflow: hidden;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.rt-jump__progress {
		display: block;
		height: 0.25rem;
		margin-top: var(--rt-space-1);
		overflow: hidden;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-line);
	}
	.rt-jump__progress-fill {
		display: block;
		height: 100%;
		border-radius: inherit;
		corner-shape: inherit;
		background: var(--rt-ink);
	}
	.rt-jump__clear-slot {
		display: flex;
		flex: none;
		align-items: center;
	}
	.rt-jump__clear {
		padding: var(--rt-space-2);
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: none;
		color: var(--rt-ink-2);
		font: inherit;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		white-space: nowrap;
		cursor: pointer;
		opacity: 0;
		transition: opacity var(--rt-motion) var(--rt-motion-ease-out);
	}
	.rt-jump__rail:hover .rt-jump__clear,
	.rt-jump__clear:focus-visible {
		opacity: 1;
	}
	@media (hover: hover) {
		.rt-jump__clear:hover {
			background: var(--rt-wash);
			color: var(--rt-ink);
		}
	}
	.rt-jump__clear:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	@media (hover: none) {
		.rt-jump__clear {
			opacity: 1;
		}
	}
	.rt-jump__go {
		display: inline-flex;
		flex: none;
		color: var(--rt-ink-2);
	}
</style>
