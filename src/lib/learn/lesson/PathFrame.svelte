<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import LessonArt from './iso/LessonArt.svelte';
	import UnitHead from './UnitHead.svelte';
	import { progress } from './progress.svelte.js';

	let {
		name,
		intro,
		introLines = 1,
		icon,
		disclaimer = '',
		done = 0,
		total = 0,
		loading = false,
		pinned = false,
		invite = false,
		back,
		action,
		children,
		after
	} = $props();

	const facts = $derived([
		{ icon: 'book', text: `${done} of ${total} lessons` },
		{ icon: 'star', text: `${progress.xp} XP` },
		{ icon: 'calendar', text: `${progress.streak} day streak` }
	]);
</script>

<PageSheet title="" ruled={false}>
	<div class="subject" class:subject--back={back}>
		{#if back}<div class="subject__back">{@render back()}</div>{/if}

		<aside class="subject__card" class:subject__card--loading={loading} aria-label={name}>
			<LessonArt {icon} size={88} float />
			<h1 class="subject__name">{name}</h1>
			<div class="subject__intro" style:--intro-lines={introLines}>
				{#if loading}<Skeleton width="11rem" />{:else}{intro}{/if}
			</div>
			{#if disclaimer}<p class="subject__note">{disclaimer}</p>{/if}
			<ul class="subject__facts">
				{#each facts as fact (fact.icon)}
					<li>
						<Icon name={fact.icon} size={18} />
						{#if loading}<Skeleton width="3.5rem" />{:else}{fact.text}{/if}
					</li>
				{/each}
			</ul>
			{#if loading}<Skeleton
					kind="block"
					width="9rem"
					height="2rem"
				/>{:else}{@render action?.()}{/if}
		</aside>

		<div class="subject__path">
			{#if invite}<div class="subject__invite">{@render action?.()}</div>{/if}
			{#if pinned}
				<div class="subject__pin">
					<UnitHead eyebrow="{done} of {total} lessons" title={name} />
				</div>
			{/if}
			{@render children?.()}
			<div class="subject__end">
				{#if disclaimer}<p class="subject__note">{disclaimer}</p>{/if}
				{#if !loading && !invite}{@render action?.()}{/if}
			</div>
		</div>
	</div>
	{@render after?.()}
</PageSheet>

<style>
	.subject {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'card' 'path';
		gap: var(--rt-space-5);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.subject--back {
		grid-template-areas: 'back' 'card' 'path';
	}
	.subject__back {
		grid-area: back;
		display: flex;
	}
	.subject__card {
		grid-area: card;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-3);
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}
	.subject__card--loading :global(.rt-skeleton) {
		--rt-wash: var(--rt-line);
	}
	.subject__name {
		margin: var(--rt-space-2) 0 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.subject__intro {
		min-height: calc(var(--intro-lines) * 1lh);
	}
	.subject__intro,
	.subject__note {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.subject__note {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.subject__facts {
		list-style: none;
		margin: var(--rt-space-2) 0;
		padding: 0;
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-3);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
	}
	.subject__facts li {
		display: flex;
		align-items: center;
		gap: var(--rt-space-1);
		white-space: nowrap;
	}
	.subject__path {
		grid-area: path;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-7);
		min-width: 0;
	}
	.subject__invite,
	.subject__pin,
	.subject__end {
		display: none;
	}
	@media (max-width: 767px) {
		.subject {
			gap: var(--rt-space-3);
		}
		.subject--back {
			grid-template-areas: 'back' 'path';
		}
		.subject__back {
			justify-content: center;
		}
		.subject__card {
			position: absolute;
			width: 1px;
			height: 1px;
			padding: 0;
			overflow: hidden;
			clip-path: inset(50%);
		}
		.subject__card > :global(:not(h1)) {
			display: none;
		}
		.subject__path {
			gap: var(--rt-space-5);
		}
		.subject__invite {
			display: grid;
		}
		.subject__pin {
			display: contents;
		}
		.subject__end {
			display: flex;
			flex-direction: column;
			align-items: center;
			gap: var(--rt-space-3);
			text-align: center;
		}
		.subject__end:empty {
			display: none;
		}
	}
	@media (min-width: 768px) {
		.subject__card {
			padding: var(--rt-space-6);
		}
		.subject__facts {
			column-gap: var(--rt-space-5);
		}
		.subject__facts li {
			gap: var(--rt-space-2);
		}
	}
	@media (min-width: 1024px) {
		.subject {
			padding-top: var(--rt-space-5);
			grid-template-columns: minmax(18rem, 26rem) minmax(0, 34rem);
			grid-template-areas: 'card path';
			justify-content: center;
			column-gap: var(--rt-space-8);
		}
		.subject--back {
			grid-template-areas: 'card back' 'card path';
			grid-template-rows: auto 1fr;
		}
		.subject__card {
			position: sticky;
			top: calc(var(--header-bottom, 0px) + var(--rt-space-6));
			align-self: start;
		}
	}
</style>
