<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import CategoryTile from '#lib/components/CategoryTile/CategoryTile.svelte';
	import { SUBJECTS } from '#lib/learn/subjects.js';
</script>

<Seo
	title="Learn"
	description="Learn real estate investing: David Greene’s books, investing strategies, financing, negotiating, how houses are built and where to invest."
/>

<PageSheet
	title="Learn"
	intro="Pick a subject to dig into: David’s books, investing strategies, financing, negotiating, how houses are built, or where to invest."
>
	<ul class="subjects">
		{#each SUBJECTS as s (s.id)}
			<li>
				<CategoryTile icon={s.icon} label={s.name} count={s.note} href={s.href} />
			</li>
		{/each}
	</ul>
</PageSheet>

<style>
	.subjects {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
		gap: 1rem;
	}
	.subjects :global(.rt-category-tile) {
		height: 100%;
	}
</style>
