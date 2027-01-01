<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Tag from '#lib/components/Tag/Tag.svelte';
	import { ASSET_CLASSES, INTERESTS, labelsOf, professionOf, saysSomething } from './about.js';

	let { about, mine = false, onedit } = $props();

	const pro = $derived(professionOf(about.profession));
	const assets = $derived(labelsOf(ASSET_CLASSES, about.assets));
	const interests = $derived(labelsOf(INTERESTS, about.interests));
</script>

{#snippet tags(labels)}
	<span class="about__tags">
		{#each labels as label (label)}<Tag {label} />{/each}
	</span>
{/snippet}

{#if mine || saysSomething(about)}
	<section class="about" aria-label="About me">
		<SectionHead title="About me">
			{#snippet action()}
				{#if mine}
					<Button variant="outline" size="small" onclick={onedit}>Edit</Button>
				{/if}
			{/snippet}
		</SectionHead>

		{#if pro}
			<p class="about__pro">
				<Icon name={pro.icon} size={20} />
				<span><b>{pro.title}</b> · Works in real estate</span>
			</p>
		{:else if mine && !about.profession}
			<div class="about__ask">
				<p>
					<b>Do you work in real estate?</b> Agents, loan officers, insurance pros and property managers
					have to say so on their profile.
				</p>
				<Button size="small" onclick={onedit}>Answer</Button>
			</div>
		{/if}

		{#if about.text}
			<p class="about__text">{about.text}</p>
		{:else if mine}
			<p class="about__empty">Tell members who you are and what you’re working toward.</p>
		{/if}

		<dl class="about__facts">
			{#if mine || about.owned !== null}
				<div>
					<dt>Properties owned</dt>
					<dd>
						{#if about.owned !== null}{about.owned.toLocaleString('en-US')}{:else}<span
								class="about__empty">Not added yet</span
							>{/if}
					</dd>
				</div>
			{/if}
			{#if mine || assets.length}
				<div>
					<dt>Invests in</dt>
					<dd>
						{#if assets.length}{@render tags(assets)}{:else}<span class="about__empty"
								>Not added yet</span
							>{/if}
					</dd>
				</div>
			{/if}
			{#if mine || interests.length}
				<div>
					<dt>Interests</dt>
					<dd>
						{#if interests.length}{@render tags(interests)}{:else}<span class="about__empty"
								>Not added yet</span
							>{/if}
					</dd>
				</div>
			{/if}
		</dl>
	</section>
{/if}

<style>
	.about {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding: var(--rt-space-5) var(--rt-gutter) var(--rt-space-4);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.about p,
	.about dl,
	.about dd {
		margin: 0;
	}
	.about b {
		font-weight: var(--rt-weight-semibold);
	}
	.about__pro {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.about__ask {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-4);
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}
	.about__text {
		overflow-wrap: anywhere;
		white-space: pre-line;
	}
	.about__empty,
	.about dt {
		color: var(--rt-ink-2);
	}
	.about__facts {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.about__facts > div {
		display: grid;
		grid-template-columns: 9rem minmax(0, 1fr);
		gap: var(--rt-space-3);
	}
	.about__tags {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
	@media (max-width: 767px) {
		.about__facts > div {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--rt-space-1);
		}
	}
</style>
