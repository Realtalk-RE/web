<script>
	import SubMenu from '#lib/components/SubMenu/SubMenu.svelte';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import CourseRow from '#lib/components/CourseRow/CourseRow.svelte';
	import FeedTabs from '#lib/components/FeedTabs/FeedTabs.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import LessonArt from '#lib/learn/lesson/iso/LessonArt.svelte';
	import { PATHS } from '#lib/learn/subjects.js';
	import {
		HOST_NAME,
		briefing,
		greeting,
		setSound,
		sfx,
		soundOn,
		speak,
		stopVoice
	} from '#lib/learn/host.js';

	const active = $derived(PATHS.find((p) => p.id === page.url.searchParams.get('tab')) ?? PATHS[0]);
	const activeIndex = $derived(PATHS.indexOf(active));

	let sound = $state(false);
	let speaking = $state(false);
	let typed = $state('');
	let reduceMotion = false;
	let typer;

	function brief(text, id) {
		clearInterval(typer);
		if (reduceMotion) typed = text;
		else {
			typed = '';
			let i = 0;
			typer = setInterval(() => {
				i += 2;
				typed = text.slice(0, i);
				if (i >= text.length) clearInterval(typer);
			}, 18);
		}
		if (sound) {
			speak(text, {
				id,
				onstart: () => (speaking = true),
				onend: () => (speaking = false)
			});
		}
	}

	onMount(() => {
		reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		sound = soundOn();
		if (page.url.searchParams.get('tab'))
			brief(briefing(active, activeIndex, PATHS.length), active.id);
		else brief(greeting(), 'greeting');
		return () => {
			clearInterval(typer);
			stopVoice();
		};
	});

	function toggleSound() {
		sound = !sound;
		setSound(sound);
		if (sound) {
			sfx.online();
			setTimeout(() => brief(greeting(), 'greeting'), 350);
		} else {
			speaking = false;
		}
	}

	function pickTab(id) {
		if (id === active.id) return;
		if (sound) sfx.open();
		const url = new URL(page.url);
		url.searchParams.set('tab', id);
		goto(url, { replace: true, reset: false }).then(() =>
			brief(briefing(active, activeIndex, PATHS.length), active.id)
		);
	}

	const sections = PATHS.map((p) => ({ id: p.id, label: p.name }));
</script>

<Seo
	title="Training"
	description="Guided real estate investing training with ATLAS, your RealTalk training co-pilot."
/>

<PageSheet title="Training" intro="ATLAS briefs you on each section, then you pick a subject.">
	{#snippet action()}
		<Button href="/learn" variant="outline" size="small">Back to Learn</Button>
	{/snippet}

	<Card flat>
		<div class="host" class:host--speaking={speaking}>
			<span class="host__orb" aria-hidden="true">
				<Icon name={speaking ? 'waves' : 'navigation'} size={24} />
			</span>
			<div class="host__body">
				<p class="host__name">{HOST_NAME} · Training co-pilot</p>
				<p class="host__line" aria-live="polite">{typed}</p>
			</div>
			<Button variant="outline" size="small" aria-pressed={sound} onclick={toggleSound}>
				<Icon name={sound ? 'waves' : 'mute'} size={18} />
				{sound ? 'Sound on' : 'Sound off'}
			</Button>
		</div>
	</Card>

	<div class="tabs">
		<SubMenu items={sections} active={active.id} label="Training sections" onpick={pickTab}>
			<FeedTabs tabs={sections} active={active.id} onchange={pickTab} label="Training sections" />
		</SubMenu>
	</div>

	<ul class="subjects">
		{#each active.subjects as subject (subject.id)}
			<CourseRow name={subject.name} detail={subject.note} href={subject.href} action="Start">
				{#snippet mark()}<LessonArt icon={subject.icon} size={48} still />{/snippet}
			</CourseRow>
		{/each}
	</ul>
</PageSheet>

<style>
	.host {
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: var(--rt-space-4);
	}
	.host__orb {
		display: grid;
		place-items: center;
		width: 3rem;
		height: 3rem;
		border-radius: 50%;
		background: var(--rt-wash);
		color: var(--rt-blue-text);
	}
	.host--speaking .host__orb {
		box-shadow: inset 0 0 0 2px var(--rt-blue);
	}
	.host__name {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		color: var(--rt-blue-text);
	}
	.host__line {
		min-height: 3em;
		margin: var(--rt-space-1) 0 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.tabs {
		overflow-x: auto;
		scrollbar-width: none;
	}
	.tabs::-webkit-scrollbar {
		display: none;
	}
	.tabs :global(.rt-feed-tabs) {
		min-width: 32rem;
	}
	.subjects {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--rt-space-3);
	}
	@media (max-width: 40rem) {
		.host {
			grid-template-columns: auto 1fr;
		}
		.host > :global(:last-child) {
			grid-column: 1 / -1;
			justify-self: start;
		}
	}
</style>
