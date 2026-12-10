<script>
	import { groupOf } from '#lib/learn/subjects.js';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import CategoryTile from '#lib/components/CategoryTile/CategoryTile.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import { BUILD_ORDER, TOPICS } from '#lib/learn/construction.js';

	const backTab = $derived(groupOf('construction'));
</script>

<Seo
	title="Construction"
	description="How a house is built, what wears out and how to fix common repairs: foundation, framing, roof, plumbing, electrical, HVAC, kitchens, bathrooms and more."
/>

<PageSheet
	title="Construction"
	intro="How a house is put together, what wears out, and how to handle the repairs that come up most. Know what you’re looking at before you make an offer or plan a rehab."
>
	<div class="learn">
		<Button variant="link" size="compact" href="/learn?tab={backTab.id}">← {backTab.label}</Button>

		<section aria-label="Topics">
			<SectionHead title="Topics" level={2} size="title" />
			<ul class="learn__topics">
				{#each TOPICS as t (t.id)}
					<li>
						<CategoryTile
							icon={t.icon}
							label={t.name}
							count={t.note}
							href="/learn/construction/{t.id}"
						/>
					</li>
				{/each}
			</ul>
		</section>

		<section aria-label="How a house goes up">
			<SectionHead title="How a house goes up" level={2} size="title" />
			<p class="learn__note">
				Houses are built in the same order every time. Knowing it tells you what a repair will
				disturb: anything inside a finished wall means opening the wall.
			</p>
			<ol class="learn__order">
				{#each BUILD_ORDER as [name, note], i (name)}
					<li>
						<span class="learn__num">{i + 1}</span>
						<span><b>{name}.</b> {note}</span>
					</li>
				{/each}
			</ol>
		</section>
	</div>
</PageSheet>

<style>
	.learn {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 2rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.learn section {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		width: 100%;
	}
	.learn__topics {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(17rem, 1fr));
		gap: 1rem;
	}
	.learn__topics :global(.rt-category-tile) {
		height: 100%;
	}
	.learn__note {
		margin: 0;
		max-width: 44rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.learn__order {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		max-width: 44rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.learn__order li {
		display: flex;
		gap: 0.75rem;
		align-items: baseline;
	}
	.learn__num {
		flex: none;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1.75rem;
		height: 1.75rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-blue-text);
		font-size: var(--rt-meta-size);
		font-weight: var(--rt-title-weight);
	}
</style>
