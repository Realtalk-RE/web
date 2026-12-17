<script>
	import MarkList from '#lib/MarkList.svelte';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Button from '#lib/components/Button/Button.svelte';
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
		{#each PROGRAMS as p, i (p.id)}
			<article class="program" aria-labelledby="program-{p.id}">
				<div class="program__name">
					<h2 id="program-{p.id}">{p.name}</h2>
					<p>{p.tagline}</p>
				</div>
				<div class="program__points"><MarkList items={p.points} /></div>
				<div class="program__join">
					{#if p.price}
						<div>
							<p class="program__price">{p.price}</p>
							{#if p.priceNote}<p class="program__fine">{p.priceNote}</p>{/if}
						</div>
					{/if}
					<Button
						variant={i === 0 ? 'primary' : 'tint'}
						size="compact"
						href={p.cta.href}
						target={p.cta.site ? '_blank' : undefined}
						rel={p.cta.site ? 'noopener' : undefined}
						aria-label={p.cta.site ? `${p.cta.label} at ${p.cta.site}` : undefined}
					>
						{p.cta.label}
					</Button>
					{#if p.cta.site}<p class="program__fine">{p.cta.site}</p>{/if}
				</div>
			</article>
		{/each}
	</div>
	<p class="program__fine">
		The GreeneHouse and the DG Mastermind are David Greene’s programs. Members can’t sell coaching
		or courses on RealTalk. See <a href="/promise">Our promise</a>.
	</p>
</PageSheet>

<style>
	.program {
		display: grid;
		gap: var(--rt-space-4) var(--rt-space-6);
		padding: var(--rt-space-5) 0;
		border-top: 1px solid var(--rt-line);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.program:last-child {
		border-bottom: 1px solid var(--rt-line);
	}
	.program h2,
	.program p,
	.program__fine {
		margin: 0;
	}
	.program h2 {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.program__name p {
		color: var(--rt-ink-2);
	}
	.program__points :global(.marks) {
		grid-template-columns: minmax(0, 1fr);
		gap: var(--rt-space-2);
	}
	.program__join {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-2);
	}
	.program__price {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		font-variant-numeric: tabular-nums;
	}
	.program__fine {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.program__fine a {
		color: var(--rt-blue-text);
	}
	@media (min-width: 1024px) {
		.program {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.6fr) 14rem;
		}
	}
</style>
