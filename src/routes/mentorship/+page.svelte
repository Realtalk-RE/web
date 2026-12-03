<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { PROGRAMS } from '#lib/mentorship.js';
</script>

<Seo
	title="Mentorship"
	description="Coaching with David Greene: the GreeneHouse group program, the DG Mastermind, the Spartan League and 1-on-1 calls."
/>

<PageSheet
	title="Mentorship"
	intro="Ways to work with David and other investors. No guaranteed-income claims, no upsell ladders."
>
	<div class="programs">
		{#each PROGRAMS as p (p.id)}
			<Card>
				<article class="program" aria-labelledby="program-{p.id}">
					<span class="program__icon"><Icon name={p.icon} size={24} /></span>
					<h2 class="program__name" id="program-{p.id}">{p.name}</h2>
					<p class="program__tagline">{p.tagline}</p>
					<ul class="program__points">
						{#each p.points as point (point)}<li>{point}</li>{/each}
					</ul>
					{#if p.price}<p class="program__price">{p.price}</p>{/if}
					<Button
						variant="primary"
						size="compact"
						href={p.cta.href}
						target={p.cta.href.startsWith('http') ? '_blank' : undefined}
						rel={p.cta.href.startsWith('http') ? 'noopener' : undefined}
					>
						{p.cta.label}
					</Button>
				</article>
			</Card>
		{/each}
	</div>
	<p class="programs__fine">
		The GreeneHouse and the DG Mastermind are David Greene’s programs. Members can’t sell coaching
		or courses on RealTalk. See <a href="/promise">Our promise</a>.
	</p>
</PageSheet>

<style>
	.programs {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
		gap: 1rem;
		padding: 1.5rem 2rem 0;
	}
	@media (max-width: 767px) {
		.programs {
			padding: 1.25rem 1rem 0;
		}
	}
	.program {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.5rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.program__icon {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 3rem;
		height: 3rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		color: var(--rt-blue-text);
	}
	.program__name {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.program__tagline,
	.program__price {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.program__tagline {
		color: var(--rt-ink-2);
	}
	.program__price {
		font-weight: var(--rt-title-weight);
	}
	.program__points {
		margin: 0;
		padding-left: 1.25rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.programs__fine {
		margin: 0;
		padding: 1rem 2rem 2rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.programs__fine a {
		color: var(--rt-blue-text);
	}
	@media (max-width: 767px) {
		.programs__fine {
			padding: 1rem 1rem 2rem;
		}
	}
</style>
