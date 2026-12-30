<script>
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import ChoiceList from '#lib/components/ChoiceList/ChoiceList.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import { notify } from '#lib/toast/toast.svelte.js';
	import {
		TEST_FEATURES,
		TEST_GROUPS,
		countMarks,
		nextToTest,
		resultsMessage
	} from '#lib/testing/features.js';
	import { openComment, sendNote, setMark, testing } from '#lib/testing/testing.svelte.js';

	const MARKS = [
		{ id: 'works', label: 'Works' },
		{ id: 'broken', label: 'Broken' }
	];

	let busy = $state(false);
	let error = $state('');

	const counts = $derived(countMarks(testing.marks));
	const tried = $derived(counts.works + counts.broken);
	const next = $derived(nextToTest(testing.marks));

	function pick(feature, mark) {
		setMark(feature.href, mark);
		if (testing.marks[feature.href] === 'broken') {
			openComment({ page: feature.href, spot: feature.label });
		}
	}

	async function sendResults() {
		busy = true;
		error = '';
		const sent = await sendNote({ message: resultsMessage(testing.marks), page: '/testing' });
		busy = false;
		if (sent.error) error = sent.error;
		else if (sent.ok) notify('Results sent. Thank you.', { record: false });
	}
</script>

<Seo title="What to test" description="Every RealTalk feature that needs a tester." noindex />

<PageSheet
	title="What to test"
	intro="Try each one, then mark it Works or Broken. On a computer, right-click anything on the site to leave a quick comment. On a phone, open the menu and tap Send feedback."
>
	<div class="testing">
		<div class="testing__start">
			<Input
				label="Your name (goes with your comments)"
				autocomplete="name"
				bind:value={testing.tester}
			/>
			<p class="testing__count" role="status">
				{tried} of {TEST_FEATURES.length} tried. {counts.broken} broken.
			</p>
			<div class="testing__actions">
				{#if next}<Button href={next.href}>Test next: {next.label}</Button>{/if}
				<Button variant="outline" disabled={busy || !tried} onclick={sendResults}
					>{busy ? 'Sending…' : 'Send my results'}</Button
				>
			</div>
			{#if error}<p class="testing__error" role="alert">{error}</p>{/if}
		</div>

		{#each TEST_GROUPS as group (group.id)}
			<section aria-label={group.label}>
				<SectionHead title={group.label} level={2} size="title" />
				<ul class="testing__list">
					{#each group.features as feature (feature.href)}
						<li>
							<div class="testing__feature">
								<a href={feature.href}>{feature.label}</a>
								<span>{feature.task}</span>
							</div>
							<ChoiceList
								label="{feature.label} result"
								size="small"
								options={MARKS}
								selected={[testing.marks[feature.href]]}
								onpick={(mark) => pick(feature, mark)}
							/>
						</li>
					{/each}
				</ul>
			</section>
		{/each}
	</div>
</PageSheet>

<style>
	.testing {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-6);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.testing__start {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		max-width: var(--rt-width-read);
	}
	.testing__count,
	.testing__error {
		margin: 0;
	}
	.testing__error {
		color: var(--rt-error);
	}
	.testing__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
	.testing__list {
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.testing__list li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-2) var(--rt-space-4);
		padding: var(--rt-space-3) 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.testing__feature {
		display: flex;
		flex: 1 1 16rem;
		flex-direction: column;
		min-width: 0;
	}
	.testing__feature a {
		color: var(--rt-ink);
		font-weight: var(--rt-title-weight);
	}
	.testing__feature span {
		color: var(--rt-ink-2);
	}
</style>
