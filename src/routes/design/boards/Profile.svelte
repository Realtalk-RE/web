<script>
	/** Canvas artboard 09 — Profile · posts, replies, articles, doors. Same content as the canvas. */
	import ProfileHeader from '#lib/components/ProfileHeader/ProfileHeader.svelte';
	import ProfileTabs from '#lib/components/ProfileHeader/ProfileTabs.svelte';
	import ActivityRow from '#lib/components/ActivityRow/ActivityRow.svelte';
	import StoryRow from '#lib/components/StoryRow/StoryRow.svelte';
	import StatStrip from '#lib/components/StatStrip/StatStrip.svelte';
	import PortfolioList from '#lib/components/PortfolioList/PortfolioList.svelte';
	import Toggle from '#lib/components/Toggle/Toggle.svelte';

	const person = (handle) => `/design/people/${handle}.svg`;
	const ranch = '/design/homes/mesa-ranch.svg';
	const duplex = '/design/homes/indy-duplex.svg';

	let tab = $state('posts');
	let sharesDoors = $state(true);
	const tabs = $derived([
		{ id: 'posts', label: 'Posts' },
		{ id: 'replies', label: 'Replies' },
		{ id: 'articles', label: 'Articles' },
		...(sharesDoors ? [{ id: 'doors', label: 'Doors' }] : [])
	]);
	const current = $derived(tabs.some((t) => t.id === tab) ? tab : 'posts');
</script>

<section class="board">
	<p class="board__no">09 · Profile · posts, replies, articles, doors</p>

	<div class="ground">
		<main class="card">
			<ProfileHeader
				coverSrc="/design/covers/desert-skyline.svg"
				coverAlt="Desert skyline at sunset"
				avatarSrc={person('dana_flips')}
				name="Dana Morales"
				handle="dana_flips"
				bio="Self-managing 6 doors in the east valley. Day job in nursing. I post every deal with the real numbers, good or bad."
				meta={[
					{ icon: 'pin', label: 'Mesa, AZ' },
					{ icon: 'home', label: '6 doors' },
					{ icon: 'calendar', label: 'Investing since 2021' }
				]}
				followers={1204}
				following={38}
				followerAvatars={[person('ravi_fourplex'), person('marcus_brrrr'), person('tasha_6doors')]}
			/>
			<ProfileTabs {tabs} active={current} onchange={(id) => (tab = id)} />

			<div class="content">
				{#if current === 'posts'}
					<ActivityRow
						avatarSrc={person('dana_flips')}
						handle="dana_flips"
						time="2h"
						cityLabel="PHX"
						text="Under contract in Mesa. Seller cut $12.5k. Covers PITI, not reserves."
						meta="41 likes · 14 replies"
					/>
					<ActivityRow
						avatarSrc={person('dana_flips')}
						handle="dana_flips"
						time="3d"
						cityLabel="PHX"
						text="Raised rent $75 on a tenant of four years. Asked first, explained why. She stayed."
						meta="88 likes · 22 replies"
					/>
				{:else if current === 'replies'}
					<ActivityRow
						avatarSrc={person('dana_flips')}
						replyTo="@marcus_brrrr"
						text="What did the appraiser use for comps? Mine ignored the two closest sales."
					/>
					<ActivityRow
						avatarSrc={person('dana_flips')}
						replyTo="@tasha_6doors"
						text="I use the free county records and call the last landlord. Costs nothing."
					/>
				{:else if current === 'articles'}
					<StoryRow
						kicker="Member analysis"
						title="My first duplex, every number"
						dek="What I paid, what broke, and what it clears after 18 months."
						meta="Nov 2 · 7 min · 312 likes"
						image={duplex}
					/>
					<StoryRow
						kicker="Member analysis"
						title="Screening tenants for $0"
						dek="County records, one phone call, and the question I always ask."
						meta="Oct 14 · 5 min · 540 likes"
						image={ranch}
					/>
					<StoryRow
						kicker="Member analysis"
						title="Why I passed on 11 Mesa deals"
						dek="Insurance and taxes killed most of them. Here is the math."
						meta="Sep 30 · 6 min · 201 likes"
						image={ranch}
					/>
				{:else}
					<div class="doors">
						<StatStrip
							stats={[
								{ label: 'Doors', value: '6' },
								{ label: 'Cash flow / mo', value: '+$1,840', tone: 'up' },
								{ label: 'Markets', value: '2' }
							]}
						/>
						<PortfolioList
							size={64}
							addLabel=""
							properties={[
								{
									id: 'a',
									image: ranch,
									title: '3/2 ranch',
									city: 'Mesa',
									value: '+$310',
									tone: 'up'
								},
								{
									id: 'b',
									image: duplex,
									title: 'Duplex',
									city: 'Tempe',
									value: '+$640',
									tone: 'up'
								},
								{
									id: 'c',
									image: ranch,
									title: 'Fourplex',
									city: 'Mesa',
									value: '+$890',
									tone: 'up'
								}
							]}
						/>
					</div>
				{/if}
			</div>
		</main>

		<aside class="note">
			<span>Doors appear only when the person shares them</span>
			<Toggle title="Shares their doors" bind:checked={sharesDoors} />
		</aside>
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

	/* Profiles sit on Wash, not the screen tint. */
	.ground {
		display: grid;
		grid-template-columns: minmax(0, 42.5rem) minmax(0, 1fr);
		gap: 5rem;
		align-items: start;
		padding: 3rem;
		background: var(--rt-wash);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
	}
	@media (max-width: 64rem) {
		.ground {
			grid-template-columns: minmax(0, 1fr);
			gap: 2rem;
			padding: 1rem;
		}
	}

	.card {
		overflow: hidden;
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}
	.content {
		display: flex;
		flex-direction: column;
		padding: 0.5rem 2rem 2rem;
	}
	.doors {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding-top: 1rem;
	}
	.doors :global(.rt-portfolio) {
		border-top: 0;
	}
	.doors :global(.rt-portfolio__row) {
		padding: 1rem 0;
	}

	.note {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 1.25rem 1.5rem;
		background: var(--rt-paper);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.note > span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
