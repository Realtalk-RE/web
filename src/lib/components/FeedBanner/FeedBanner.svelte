<script>
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';

	let { title, stats = [], action = undefined, link = undefined, art = undefined } = $props();
</script>

<section class="rt-feed-banner" aria-label={title}>
	<div class="rt-feed-banner__card">
		{#if art}
			<div class="rt-feed-banner__lines" aria-hidden="true"></div>
			<div class="rt-feed-banner__art">{@render art()}</div>
		{/if}
		<h3 class="rt-feed-banner__title">{title}</h3>
		{#if stats.length}
			<dl class="rt-feed-banner__stats">
				{#each stats as stat (stat.label)}
					<div>
						<dt>
							{stat.label}
							{#if stat.note}<span class="rt-feed-banner__note">{stat.note}</span>{/if}
						</dt>
						<dd>{stat.value}</dd>
					</div>
				{/each}
			</dl>
		{/if}
		{#if action || link}
			<div class="rt-feed-banner__actions">
				{#if action}
					<Button
						variant="outline"
						size="compact"
						href={action.href}
						target={action.external ? '_blank' : undefined}
						rel={action.external ? 'noopener noreferrer' : undefined}>{action.label}</Button
					>
				{/if}
				{#if link}
					<a class="rt-feed-banner__link" href={link.href}>
						{link.label}
						<Icon name="arrow-right" size={16} />
					</a>
				{/if}
			</div>
		{/if}
	</div>
</section>

<style>
	.rt-feed-banner {
		container-type: inline-size;
		min-width: 0;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.rt-feed-banner__card {
		--rt-feed-banner-pad: var(--rt-space-4);
		--rt-feed-banner-art: 4.5rem;

		position: relative;
		isolation: isolate;
		overflow: hidden;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-feed-banner-pad);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
	}
	.rt-feed-banner__lines {
		position: absolute;
		z-index: -1;
		top: 0;
		right: 0;
		width: 45%;
		height: calc(var(--rt-feed-banner-art) + 2 * var(--rt-feed-banner-pad));
		background: repeating-linear-gradient(
			to bottom,
			transparent 0 5px,
			var(--rt-line) 5px 7px
		);
		clip-path: polygon(25% 0, 100% 0, 100% 100%, 0 100%);
		mask-image: linear-gradient(to bottom, black 60%, transparent);
	}
	.rt-feed-banner__art {
		position: absolute;
		top: var(--rt-feed-banner-pad);
		right: var(--rt-feed-banner-pad);
		width: var(--rt-feed-banner-art);
		aspect-ratio: 1;
	}
	.rt-feed-banner__title {
		display: flex;
		align-items: center;
		min-height: var(--rt-feed-banner-art);
		margin: 0;
		font-size: var(--rt-h3-size);
		line-height: var(--rt-h3-line);
		font-weight: var(--rt-h3-weight);
		letter-spacing: var(--rt-h3-tracking);
		white-space: nowrap;
	}
	.rt-feed-banner__stats {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-3) var(--rt-space-5);
		margin: 0;
		white-space: nowrap;
	}
	.rt-feed-banner__stats dt {
		font-size: var(--rt-caption-size);
		line-height: var(--rt-caption-line);
		color: var(--rt-ink-2);
	}
	.rt-feed-banner__note {
		color: var(--rt-ink);
	}
	.rt-feed-banner__stats dd {
		margin: 0;
		font-size: var(--rt-h5-size);
		line-height: var(--rt-h5-line);
		font-weight: var(--rt-h5-weight);
		letter-spacing: var(--rt-h5-tracking);
	}
	.rt-feed-banner__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-1) var(--rt-space-3);
		white-space: nowrap;
	}
	.rt-feed-banner__actions :global(.rt-button) {
		box-shadow: inset 0 0 0 1px var(--rt-ink);
		font-size: var(--rt-paragraph-small-size);
		font-weight: var(--rt-weight-regular);
	}
	.rt-feed-banner__link {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-1);
		min-height: 2.5rem;
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		color: var(--rt-ink);
		text-decoration: none;
	}
	.rt-feed-banner__link:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	@media (hover: hover) {
		.rt-feed-banner__link:hover {
			text-decoration: underline;
		}
	}

	@container (min-width: 40rem) {
		.rt-feed-banner__card {
			--rt-feed-banner-pad: var(--rt-space-5);
			--rt-feed-banner-art: 9rem;

			gap: var(--rt-space-5);
		}
		.rt-feed-banner__lines {
			width: 34%;
			height: 100%;
			mask-image: none;
		}
		.rt-feed-banner__title {
			min-height: 0;
			font-size: var(--rt-value-size);
			line-height: var(--rt-value-line);
			letter-spacing: var(--rt-value-tracking);
		}
		.rt-feed-banner__stats {
			gap: var(--rt-space-7);
		}
		.rt-feed-banner__stats dt {
			font-size: var(--rt-paragraph-large-size);
			line-height: var(--rt-paragraph-large-line);
			letter-spacing: var(--rt-paragraph-large-tracking);
		}
		.rt-feed-banner__note {
			margin-left: var(--rt-space-1);
		}
		.rt-feed-banner__stats dd {
			font-size: var(--rt-h2-size);
			line-height: var(--rt-h2-line);
			letter-spacing: var(--rt-h2-tracking);
		}
		.rt-feed-banner__actions {
			gap: var(--rt-space-4);
		}
		.rt-feed-banner__actions :global(.rt-button),
		.rt-feed-banner__link {
			font-size: var(--rt-paragraph-large-size);
		}
	}

	@container (min-width: 80rem) {
		.rt-feed-banner__card {
			display: grid;
			grid-template-columns: auto 1fr;
			align-items: center;
			align-content: center;
			column-gap: var(--rt-space-8);
			min-height: calc(var(--rt-feed-banner-art) + 2 * var(--rt-feed-banner-pad));
		}
		.rt-feed-banner__lines {
			width: 20rem;
		}
		.rt-feed-banner__stats {
			grid-column: 2;
			grid-row: 1 / span 2;
		}
		.rt-feed-banner__actions {
			grid-column: 1;
		}
	}
</style>
