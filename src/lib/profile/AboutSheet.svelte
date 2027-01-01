<script>
	import ChoiceList from '#lib/components/ChoiceList/ChoiceList.svelte';
	import EditSheet from '#lib/components/EditSheet/EditSheet.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import { readMemberAnswers } from '#lib/member.js';
	import {
		ABOUT_TEXT_LIMIT,
		ASSET_CLASSES,
		INTERESTS,
		PROFESSION_CHOICES,
		aboutProblem,
		emptyAbout,
		startingDraft
	} from './about.js';

	let { about, properties = 0, variant = 'desktop', onsave } = $props();

	let open = $state(false);
	let draft = $state(startingDraft(emptyAbout()));
	let error = $state('');

	export function start() {
		draft = startingDraft(about, readMemberAnswers());
		error = '';
		open = true;
	}

	const suggested = $derived(properties > 0 ? String(properties) : '');

	function toggle(field, id) {
		draft[field] = draft[field].includes(id)
			? draft[field].filter((picked) => picked !== id)
			: [...draft[field], id];
	}

	function save() {
		error = aboutProblem(draft);
		if (error) return;
		try {
			onsave({ ...draft, owned: String(draft.owned).trim() || suggested });
			open = false;
		} catch (err) {
			error = err.message;
		}
	}
</script>

<EditSheet {open} title="About me" {variant} {error} onclose={() => (open = false)} onsave={save}>
	<div class="about-sheet__group">
		<h3>Do you work in real estate?</h3>
		<p>Required. If you do, your profile shows your profession and a badge on your picture.</p>
		<ChoiceList
			label="Do you work in real estate?"
			options={PROFESSION_CHOICES}
			selected={[draft.profession]}
			onpick={(id) => (draft.profession = id)}
		/>
	</div>
	<Input kind="multiline" rows={4} label="About me" bind:value={draft.text} />
	<span class="about-sheet__count">{[...draft.text].length}/{ABOUT_TEXT_LIMIT}</span>
	<Input
		label={suggested ? `Properties you own (${suggested} in My doors)` : 'Properties you own'}
		placeholder={suggested}
		inputmode="numeric"
		bind:value={draft.owned}
	/>
	<div class="about-sheet__group">
		<h3>What do you invest in?</h3>
		<ChoiceList
			multiple
			label="What do you invest in?"
			options={ASSET_CLASSES}
			selected={draft.assets}
			onpick={(id) => toggle('assets', id)}
		/>
	</div>
	<div class="about-sheet__group">
		<h3>What are you interested in?</h3>
		<ChoiceList
			multiple
			label="What are you interested in?"
			options={INTERESTS}
			selected={draft.interests}
			onpick={(id) => toggle('interests', id)}
		/>
	</div>
</EditSheet>

<style>
	.about-sheet__group {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.about-sheet__group h3 {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
	}
	.about-sheet__group p,
	.about-sheet__count {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.about-sheet__count {
		align-self: flex-end;
	}
</style>
