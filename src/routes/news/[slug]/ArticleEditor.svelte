<script>
	/**
	 * The article page's edit mode, for editors only (the server's ARTICLE_EDITOR_EMAILS /
	 * ARTICLE_REVIEWERS; it checks again on save). It edits the words a reader sees: the topic,
	 * the headline, the summary (dek) and the body, a paragraph or section head at a time. The
	 * source, outlet and sentiment stay as they are (rule 03). Built only from design-system
	 * parts: Select, Input (text for heads, multiline for paragraphs), Button and Icon.
	 *
	 * onsave(edit) saves and resolves the saved story, or throws with a message to show.
	 * ondirty(boolean) tells the page whether there are unsaved changes, so it can warn first.
	 */
	import { untrack } from 'svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Select from '#lib/components/Select/Select.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { topics } from '#lib/topics.js';

	let { article, onsave, oncancel, ondirty } = $props();

	// Each block gets a local key so the list keeps its fields steady as blocks come and go.
	let nextKey = 0;
	const toBlock = (b) =>
		typeof b === 'string'
			? { key: nextKey++, kind: 'text', value: b }
			: { key: nextKey++, kind: 'heading', value: b.heading };

	// The form starts from the story as it was when Edit was pressed, and keeps its own copy.
	const start = untrack(() => ({
		topic: article.topicLabel,
		headline: article.headline,
		dek: article.dek,
		body: article.body
	}));

	let topic = $state(start.topic);
	let headline = $state(start.headline);
	let dek = $state(start.dek);
	let blocks = $state(start.body.map(toBlock));
	const startBody = JSON.stringify(start.body);
	let saving = $state(false);
	let error = $state('');

	const body = $derived(blocks.map((b) => (b.kind === 'heading' ? { heading: b.value } : b.value)));
	const dirty = $derived(
		topic !== start.topic ||
			headline !== start.headline ||
			dek !== start.dek ||
			JSON.stringify(body) !== startBody
	);
	$effect(() => ondirty?.(dirty));

	function add(kind, at = blocks.length) {
		blocks.splice(at, 0, { key: nextKey++, kind, value: '' });
	}

	function remove(index) {
		blocks.splice(index, 1);
	}

	async function save() {
		error = '';
		saving = true;
		try {
			await onsave({
				topic,
				headline,
				dek,
				// A blank line inside a paragraph (pasted text) splits it into paragraphs.
				body: body
					.flatMap((b) => (typeof b === 'string' ? b.split(/\n\s*\n/) : [b]))
					.filter((b) => (typeof b === 'string' ? b.trim() : b.heading.trim()))
			});
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not save this story.';
		} finally {
			saving = false;
		}
	}
</script>

<form
	class="editor"
	aria-label="Edit story"
	onsubmit={(event) => {
		event.preventDefault();
		save();
	}}
>
	<header class="editor__head">
		<h1 class="editor__title">Edit story</h1>
		<p class="editor__note">
			Changes go live as soon as you save. The source{article.outlet ? ` (${article.outlet})` : ''} stays
			linked.
		</p>
	</header>

	<div class="editor__topic">
		<Select label="Topic" options={topics.map((t) => t.label)} bind:value={topic} />
	</div>
	<Input label="Headline" bind:value={headline} />
	<Input kind="multiline" label="Summary" bind:value={dek} />

	<section class="editor__body" aria-label="Story">
		<h2 class="editor__section">Story</h2>
		{#if !blocks.length}
			<p class="editor__note">No story text yet. Readers see the summary only.</p>
		{/if}
		{#each blocks as block, index (block.key)}
			<div class="editor__block" class:editor__block--heading={block.kind === 'heading'}>
				<div class="editor__field">
					{#if block.kind === 'heading'}
						<Input label="Section head" bind:value={block.value} />
					{:else}
						<Input kind="multiline" rows={3} label="Paragraph" bind:value={block.value} />
					{/if}
				</div>
				<div class="editor__tools">
					<Button
						variant="ghost"
						size="compact"
						shape="circle"
						aria-label="Add a paragraph below"
						onclick={() => add('text', index + 1)}
					>
						<Icon name="plus" size={18} />
					</Button>
					<Button
						variant="ghost"
						size="compact"
						shape="circle"
						aria-label={block.kind === 'heading'
							? 'Remove this section head'
							: 'Remove this paragraph'}
						onclick={() => remove(index)}
					>
						<Icon name="trash" size={18} />
					</Button>
				</div>
			</div>
		{/each}
		<div class="editor__adds">
			<Button variant="tertiary" size="compact" onclick={() => add('text')}>
				<Icon name="plus" size={18} />Paragraph
			</Button>
			<Button variant="tertiary" size="compact" onclick={() => add('heading')}>
				<Icon name="plus" size={18} />Section head
			</Button>
		</div>
	</section>

	<footer class="editor__foot">
		{#if error}<p class="editor__error" role="alert">{error}</p>{/if}
		<div class="editor__actions">
			<Button type="submit" variant="primary" disabled={saving || !dirty}>
				{saving ? 'Saving…' : 'Save changes'}
			</Button>
			<Button variant="outline" disabled={saving} onclick={oncancel}>Cancel</Button>
		</div>
	</footer>
</form>

<style>
	/* Sits in ArticleReader's 820px reading column, past the 240px gutter. */
	.editor {
		display: flex;
		flex-direction: column;
		gap: 1rem;
		max-width: 51.25rem;
		margin-left: 17rem;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	@media (max-width: 767px) {
		.editor {
			margin-left: 0;
		}
	}

	.editor__head {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.editor__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.editor__section {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
	}
	.editor__note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}

	.editor__topic {
		max-width: 20rem;
	}

	.editor__body {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding-top: 1rem;
		border-top: 1px solid var(--rt-line);
	}

	.editor__block {
		display: flex;
		align-items: flex-start;
		gap: 0.25rem;
	}
	.editor__block--heading {
		margin-top: 0.5rem;
	}
	.editor__field {
		flex: 1;
		min-width: 0;
	}
	.editor__tools {
		display: flex;
		padding-top: 0.375rem;
	}

	.editor__adds,
	.editor__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
	}

	.editor__foot {
		position: sticky;
		bottom: 0;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding: 1rem 0;
		background: var(--rt-paper);
		border-top: 1px solid var(--rt-line);
	}
	/* Phones: stay above the floating tab bar (24px off the bottom, see +layout). */
	@media (max-width: 767px) {
		.editor__foot {
			bottom: calc(5.5rem + env(safe-area-inset-bottom, 0px));
		}
	}
	.editor__error {
		margin: 0;
		color: var(--rt-error);
	}
</style>
