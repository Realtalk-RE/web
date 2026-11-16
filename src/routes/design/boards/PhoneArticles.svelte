<script>
	/** Canvas artboard N10 — Phone articles · story list, article, article scrolled. Same data as the canvas. */
	import StoryCard from '#lib/components/StoryCard/StoryCard.svelte';
	import ArticleReader from '#lib/components/ArticleReader/ArticleReader.svelte';

	const person = (handle) => `/design/people/${handle}.svg`;
	const photo = '/design/covers/desert-skyline.svg';

	let stories = $state([
		{
			author: 'Maria Ortiz',
			avatarSrc: person('dana_flips'),
			meta: '3h ago · 6 min read',
			headline: 'The duplex math: 30 checks before you make an offer',
			dek: 'From insurance quotes to the water bill nobody mentions, these are the numbers that decide whether a duplex pays you or you pay it.',
			image: '/design/homes/indy-duplex.svg',
			imageAlt: 'Two-story side-by-side duplex with trees',
			kicker: 'Analysis',
			kickerTone: 'accent',
			saved: false,
			playing: false
		},
		{
			author: 'Dev Patel',
			avatarSrc: person('marcus_brrrr'),
			meta: 'Yesterday · 4 min read',
			trending: true,
			headline: 'Three Midwest markets still cash flow. One looks too good to pass up.',
			dek: 'We ran every duplex listed in Indianapolis, Columbus and Cleveland last month. Six cleared our bar.',
			kicker: 'IND',
			saved: false,
			playing: false
		}
	]);

	const article = {
		headline: 'Phoenix rents rise for a fourth month as listings pile up',
		dek: 'Rents keep climbing while sellers cut prices. That gap is where cash flow comes back.',
		author: 'Maria Ortiz',
		avatarSrc: person('dana_flips'),
		verified: true,
		meta: 'Updated 3h ago · 6 min read · 9 sources',
		image: photo,
		imageAlt: 'Desert skyline over the east valley at sunset',
		body: [
			{ heading: 'What happened?' },
			'Phoenix rents rose again in October, the fourth monthly gain in a row, while 22% of listings cut their asking price.',
			{ heading: 'What it means' },
			'Owners are getting more per door while sellers get less per house. That gap is where cash flow comes back.',
			{ heading: 'Why it matters for your doors' },
			'If you hold in the east valley, a renewal at market rent may cover this year’s insurance jump. If you’re buying, price cuts are your opening.'
		],
		sourcesLabel: '9 sources'
	};

	let saved = $state(false);
	let playing = $state(false);

	/** Starts a phone screen scrolled past the headline, like the canvas's "Article, scrolled". */
	function scrolledPast(node) {
		requestAnimationFrame(() => (node.scrollTop = 560));
	}
</script>

<section class="board">
	<p class="board__no">N10 · Phone articles · stories, article, article scrolled</p>

	<div class="phones">
		<section class="phone" aria-label="Stories">
			<div class="phone__screen">
				<h2 class="display">News</h2>
				{#each stories as story, i (story.headline)}
					<StoryCard
						{...story}
						onsave={() => (stories[i].saved = !stories[i].saved)}
						onlisten={() => (stories[i].playing = !stories[i].playing)}
					/>
				{/each}
			</div>
		</section>

		<section class="phone" aria-label="Article">
			<div class="phone__screen phone__screen--reader">
				<ArticleReader
					variant="phone"
					{...article}
					{saved}
					{playing}
					onsave={() => (saved = !saved)}
					onlisten={() => (playing = !playing)}
				/>
			</div>
		</section>

		<section class="phone" aria-label="Article, scrolled">
			<div class="phone__screen phone__screen--reader" use:scrolledPast>
				<ArticleReader
					variant="phone"
					{...article}
					{saved}
					{playing}
					onsave={() => (saved = !saved)}
					onlisten={() => (playing = !playing)}
				/>
			</div>
		</section>
	</div>
</section>

<style>
	.board {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	.board__no {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.phones {
		display: flex;
		flex-wrap: wrap;
		gap: 2rem;
	}

	/* A 390 × 844 phone screen, as drawn on the canvas. */
	.phone {
		position: relative;
		display: flex;
		flex-direction: column;
		width: 24.375rem;
		max-width: 100%;
		height: 52.75rem;
		overflow: hidden;
		background: var(--rt-screen);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}

	.phone__screen {
		flex: 1;
		min-height: 0;
		display: flex;
		flex-direction: column;
		overflow-y: auto;
		scrollbar-width: none;
		padding: 3.75rem 0 2rem;
	}
	/* The reader brings its own bar; the status bar's room sits outside the scroller. */
	.phone:has(.phone__screen--reader) {
		padding-top: 2.75rem;
	}
	.phone__screen--reader {
		padding: 0;
	}

	.display {
		margin: 0;
		padding: 0 1.25rem 0.5rem;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}
</style>
