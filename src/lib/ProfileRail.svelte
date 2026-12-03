<script>
	import RailCard from '#lib/components/RailCard/RailCard.svelte';
	import FollowRow from '#lib/components/FollowRow/FollowRow.svelte';
	import CalculatorTile from '#lib/components/Calculator/CalculatorTile.svelte';
	import { calculators } from '#lib/calculators/index.js';
	import * as forum from '#lib/forums/api.js';
	import { profileHref } from '#lib/forums/embeds.js';

	let { exclude = '' } = $props();

	const PEOPLE_SHOWN = 3;
	const FEED_SAMPLE = 50;

	let people = $state([]);

	function activePosters(posts, skipHandle) {
		const byHandle = new Map();
		for (const post of posts) {
			if (!post.handle || post.handle === skipHandle) continue;
			const seen = byHandle.get(post.handle);
			if (seen) seen.posts += 1;
			else byHandle.set(post.handle, { handle: post.handle, avatarSrc: post.avatarSrc, posts: 1 });
		}
		return [...byHandle.values()].sort((a, b) => b.posts - a.posts).slice(0, PEOPLE_SHOWN);
	}

	$effect(() => {
		const skip = exclude;
		forum.listFeed({ limit: FEED_SAMPLE }).then(
			(posts) => (people = activePosters(posts, skip)),
			() => (people = [])
		);
	});

	const recentLabel = (n) => `${n} recent ${n === 1 ? 'post' : 'posts'}`;
</script>

<aside class="profile-rail" aria-label="More on RealTalk">
	{#if people.length}
		<RailCard title="You might like" href="/forums" linkLabel="Forums">
			<div class="profile-rail__people">
				{#each people as person (person.handle)}
					<FollowRow
						name="@{person.handle}"
						bio={recentLabel(person.posts)}
						avatarSrc={person.avatarSrc}
						href={profileHref(person.handle)}
						followable={false}
					/>
				{/each}
			</div>
		</RailCard>
	{/if}

	<RailCard title="Run the numbers" href="/analyze" padded>
		<div class="profile-rail__calculators">
			{#each calculators as calculator (calculator.id)}
				<CalculatorTile
					href="/analyze/{calculator.id}"
					name={calculator.name}
					note={calculator.note}
					icon={calculator.icon}
				/>
			{/each}
		</div>
	</RailCard>
</aside>

<style>
	.profile-rail {
		position: sticky;
		top: 1rem;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
	}
	.profile-rail__people {
		padding-bottom: var(--rt-space-2);
	}
	.profile-rail__calculators {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-2);
	}
</style>
