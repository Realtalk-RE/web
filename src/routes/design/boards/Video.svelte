<script>
	/** Canvas artboard 10 — Video cards and player. Same content as the canvas. */
	import VideoCard from '#lib/components/VideoPlayer/VideoCard.svelte';
	import VideoPlayer from '#lib/components/VideoPlayer/VideoPlayer.svelte';

	const ranch = '/design/homes/mesa-ranch.svg';
	const duplex = '/design/homes/indy-duplex.svg';
	const skyline = '/design/covers/desert-skyline.svg';
	const dana = '/design/people/dana_flips.svg';
</script>

<section class="board">
	<p class="board__no">10 · Video cards and player</p>

	<div class="layout">
		<div class="column">
			<h2>Video cards</h2>
			<VideoCard
				image={ranch}
				title="Running the numbers on a Mesa 3/2"
				channel="dana_flips"
				channelAvatarSrc={dana}
				views="2,140 views"
				time="2 days"
				duration="12:48"
				progress={0.32}
			/>
			<div class="up-next">
				<span class="note">Up next</span>
				<VideoCard
					variant="row"
					image={duplex}
					duration="8:12"
					title="Duplex in Tempe: both sides leased"
					meta="marcus_brrrr · 5 days"
				/>
				<VideoCard
					variant="row"
					image={skyline}
					duration="21:40"
					title="East valley rent report, November"
					meta="dana_flips · 1 week"
				/>
				<VideoCard
					variant="row"
					image={ranch}
					duration="46:05"
					locked
					title="October group call"
					meta="dana_flips · Mentees only"
				/>
			</div>
		</div>

		<div class="column">
			<h2>Player</h2>
			<VideoPlayer
				posterSrc={ranch}
				title="Running the numbers on a Mesa 3/2"
				views="2,140"
				date="Nov 8, 2026"
				cityLabel="PHX"
				channelName="Dana Morales"
				channelAvatarSrc={dana}
				followers={1204}
				duration={768}
				chapters={[
					{ at: 0, title: 'The house', caption: 'Three bed, two bath, built in 1998.' },
					{
						at: 95,
						title: 'Rent comps',
						caption: 'Six comps within half a mile put rent at $2,450.'
					},
					{
						at: 230,
						title: 'Mortgage, tax, insurance',
						caption: 'At 6.75% with 25% down, that’s $2,277 a month.'
					},
					{
						at: 410,
						title: 'Repairs and vacancy',
						caption: 'I hold back 15% of rent. That’s where it goes negative.'
					},
					{
						at: 590,
						title: 'Why I still bought it',
						caption: 'I’m buying for appreciation, and I can carry $196 a month.'
					}
				]}
			/>
		</div>
	</div>
</section>

<style>
	.board {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	.board__no,
	.note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	h2 {
		margin: 3rem 0 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.layout {
		display: grid;
		grid-template-columns: minmax(0, 25rem) minmax(0, 1fr);
		gap: 5rem;
		align-items: start;
	}
	@media (max-width: 64rem) {
		.layout {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.column {
		display: flex;
		flex-direction: column;
		gap: 2rem;
	}
	.column h2 {
		margin-bottom: -0.5rem;
	}
	.up-next {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
</style>
