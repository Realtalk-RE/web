<script>
	import Icon from '../Icon/Icon.svelte';
	import { fade } from 'svelte/transition';
	import SectionHead from '../SectionHead/SectionHead.svelte';

	let { items = [], title = 'Jump back in', ondismiss } = $props();
</script>

{#if items.length}
	<section class="rt-jump" aria-label={title}>
		<SectionHead {title} level={2} />
		<ul class="rt-jump__rail">
			{#each items as item (item.href)}
				<li class="rt-jump__item" out:fade={{ duration: 200 }}>
					<a class="rt-jump__card" href={item.href}>
						<span class="rt-jump__thumb"><Icon name={item.icon} size={24} /></span>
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
		transition: opacity 150ms ease;
	}
	.rt-jump__item:hover .rt-jump__close,
	.rt-jump__close:focus-visible {
		opacity: 1;
	}
	.rt-jump__close:hover {
		background: var(--rt-wash);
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
		padding: var(--rt-space-3) var(--rt-space-4);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: inherit;
		text-decoration: none;
	}
	.rt-jump__card:hover {
		background: var(--rt-wash);
	}
	.rt-jump__card:focus-visible {
		outline: 2px solid var(--rt-ink);
		outline-offset: 2px;
	}
	.rt-jump__thumb {
		display: grid;
		flex: none;
		place-items: center;
		width: 3rem;
		height: 3rem;
		border-radius: 1rem;
		background: var(--rt-wash);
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
		background: var(--rt-ink);
	}
	.rt-jump__go {
		display: inline-flex;
		flex: none;
		color: var(--rt-ink-2);
	}
</style>
