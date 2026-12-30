<script>
	import Avatar from '#lib/components/Avatar/Avatar.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import RankAvatar from '#lib/components/RankAvatar/RankAvatar.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import ViewTabs from '#lib/components/ViewTabs/ViewTabs.svelte';
	import MacroHead from '#lib/macro/MacroHead.svelte';
	import { BOARDS, PERIODS, faceOf, leaders } from '#lib/macro/macro.js';
	import { BEST_CALLS, PEOPLE } from '#lib/macro/sample.js';

	let board = $state('calls');
	let period = $state('monthly');
	let search = $state('');

	const rows = $derived(leaders(board, period, search));
</script>

<div class="board">
	<section class="board__list">
		<MacroHead title="Leaderboard" />
		<ViewTabs
			tone="ruled"
			options={BOARDS}
			active={board}
			onchange={(next) => (board = next)}
			label="Ranked by"
		/>
		<ViewTabs
			tone="boxed"
			options={PERIODS}
			active={period}
			onchange={(next) => (period = next)}
			label="Time range"
		/>
		<Input kind="search" bind:value={search} placeholder="Search by name" />
		<div class="board__rows">
			{#each rows as row (row.id)}
				<ListRow title={row.name} sub={row.sub} amount={row.score} divider={false}>
					{#snippet leading()}
						<RankAvatar rank={row.rank} src={faceOf(row.id)} seed={row.name} />
					{/snippet}
				</ListRow>
			{:else}
				<EmptyState icon="search" title="No one by that name" note="Try a different name." />
			{/each}
		</div>
	</section>

	<aside class="board__calls">
		<SectionHead title="Best calls this month" />
		{#each BEST_CALLS as { who, call, proof } (who)}
			<article>
				<Avatar src={faceOf(who)} seed={who} size={40} />
				<div>
					<b>{PEOPLE[who].name}</b>
					<p>{call}</p>
					<p class="board__proof">{proof}</p>
				</div>
			</article>
		{/each}
	</aside>
</div>

<style>
	.board {
		display: grid;
		gap: var(--rt-space-7);
	}
	.board__list,
	.board__calls {
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.board__calls {
		gap: var(--rt-space-5);
	}
	.board__rows {
		--rt-meta-size: var(--rt-paragraph-small-size);
		--rt-meta-line: var(--rt-paragraph-small-line);
	}
	article {
		display: flex;
		gap: var(--rt-space-3);
	}
	p {
		margin: 0;
	}
	.board__proof {
		color: var(--rt-ink-2);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
	}
	@media (min-width: 1200px) {
		.board {
			grid-template-columns: minmax(0, 1fr) 20rem;
		}
	}
</style>
