<script>
	import FactRows from '#lib/FactRows.svelte';
	import MarkList from '#lib/MarkList.svelte';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import { LEGAL_UPDATED, pitchBans, promiseRules } from '#lib/legal.js';
</script>

<Seo
	title="Our promise"
	description="No pitches, no spam, no selling you out. Here's how we keep RealTalk safe."
/>

<PageSheet
	title="Our promise"
	intro="RealTalk is a safe place to learn, ask questions and find your people. No pitches, no spam, no selling you out."
>
	<SectionHead title="You will not be pitched" />
	<MarkList items={pitchBans} mark="x" />
	<SectionHead title="How we keep it that way" />
	<FactRows rows={promiseRules} />
	<p class="updated">Last updated {LEGAL_UPDATED}</p>
</PageSheet>

<style>
	.updated {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
