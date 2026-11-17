<script>
	import { untrack } from 'svelte';
	import { fade, slide } from 'svelte/transition';
	import { flip } from 'svelte/animate';
	import Input from '#lib/components/Input/Input.svelte';
	import Select from '#lib/components/Select/Select.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import ConfirmDialog from '#lib/components/ConfirmDialog/ConfirmDialog.svelte';
	import { createConfirm } from '#lib/components/ConfirmDialog/confirm.svelte.js';
	import { topics } from '#lib/topics.js';

	let { article, onsave, oncancel, ondirty, uploadImage } = $props();

	const LAYOUTS = {
		stack: { label: 'Stack', slots: null },
		'image-left': { label: 'Image left', slots: ['image', 'text'] },
		'image-right': { label: 'Image right', slots: ['image', 'text'] },
		'text-left': { label: 'Text left', slots: ['text', 'text'] },
		'text-right': { label: 'Text right', slots: ['text', 'text'] }
	};
	const LAYOUT_NAMES = Object.keys(LAYOUTS);
	const LAYOUT_LABELS = LAYOUT_NAMES.map((name) => LAYOUTS[name].label);
	const layoutNameFor = (label) => LAYOUT_NAMES.find((name) => LAYOUTS[name].label === label);
	const PART_TYPE = 'application/x-rt-part';
	const MOTION_MS = 200;

	const reduceMotion =
		typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
	const motion = (ms) => (reduceMotion ? 0 : ms);

	let nextKey = 0;

	const newPart = (kind, fields = {}) => ({
		key: nextKey++,
		kind,
		text: '',
		url: '',
		alt: '',
		caption: '',
		link: '',
		busy: false,
		over: false,
		preview: '',
		error: '',
		...fields
	});

	const newSection = (layout = 'stack', parts = [newPart('text')]) => ({
		key: nextKey++,
		layout,
		parts,
		revision: 0
	});

	const toPart = (part) =>
		part.image
			? newPart('image', {
					url: part.image.url ?? '',
					alt: part.image.alt ?? '',
					caption: part.image.caption ?? ''
				})
			: part.heading !== undefined
				? newPart('heading', { text: part.heading })
				: newPart('text', { text: part.text ?? '' });

	const fromBody = (sections) =>
		sections.map((section) => newSection(section.layout, section.parts.map(toPart)));

	const filled = (part) => (part.kind === 'image' ? !!part.url : part.text.trim() !== '');

	function partsOf(section) {
		return section.parts.flatMap((part) => {
			if (part.kind === 'image') {
				return part.url
					? [{ image: { url: part.url, alt: part.alt.trim(), caption: part.caption.trim() } }]
					: [];
			}
			const text = part.text.trim();
			if (part.kind === 'heading') return text ? [{ heading: text }] : [];
			const paragraphs =
				section.layout === 'stack'
					? text
							.split(/\n\s*\n/)
							.map((paragraph) => paragraph.trim())
							.filter(Boolean)
					: [text].filter(Boolean);
			return paragraphs.map((paragraph) => ({ text: paragraph }));
		});
	}

	function bodyOf(sections) {
		return sections
			.map((section) => ({ layout: section.layout, parts: partsOf(section) }))
			.filter((section) => section.parts.length);
	}

	const start = untrack(() => ({
		topic: article.topicLabel,
		headline: article.headline,
		dek: article.dek,
		body: article.body
	}));
	const startBody = JSON.stringify(bodyOf(fromBody(start.body)));

	let topic = $state(start.topic);
	let headline = $state(start.headline);
	let dek = $state(start.dek);
	let sections = $state(fromBody(start.body));
	let saving = $state(false);
	let tried = $state(false);
	let error = $state('');

	const body = $derived(bodyOf(sections));
	const dirty = $derived(
		topic !== start.topic ||
			headline !== start.headline ||
			dek !== start.dek ||
			JSON.stringify(body) !== startBody
	);
	$effect(() => ondirty?.(dirty));

	function problem() {
		if (sections.some((section) => section.parts.some((part) => part.busy))) {
			return 'Wait for the image to finish uploading.';
		}
		const broken = sections.findIndex((section) => {
			const slots = LAYOUTS[section.layout].slots;
			return slots && section.parts.some(filled) && !section.parts.every(filled);
		});
		if (broken !== -1) {
			const section = sections[broken];
			return `Section ${broken + 1} is ${LAYOUTS[section.layout].label}: fill in both parts, or remove it.`;
		}
		if (
			sections.some((section) =>
				section.parts.some((part) => part.kind === 'image' && part.url && !part.alt.trim())
			)
		) {
			return 'Add alt text to every image before saving.';
		}
		return '';
	}

	function addSection(at) {
		sections.splice(at, 0, newSection());
	}

	async function removeSection(index) {
		const section = sections[index];
		if (
			section.parts.some(filled) &&
			!(await confirmer.ask({
				title: 'Remove this section?',
				message: 'Its text and pictures go with it.',
				confirmLabel: 'Remove'
			}))
		)
			return;
		const at = sections.indexOf(section);
		if (at >= 0) sections.splice(at, 1);
	}

	function moveSection(from, to) {
		if (to < 0 || to >= sections.length) return;
		const [section] = sections.splice(from, 1);
		sections.splice(to, 0, section);
	}

	function imageAndText(parts) {
		return [
			parts.find((part) => part.kind === 'image') ?? newPart('image'),
			parts.find((part) => part.kind === 'text') ?? newPart('text')
		];
	}

	function twoTexts(parts) {
		const texts = parts.filter((part) => part.kind === 'text').slice(0, 2);
		while (texts.length < 2) texts.push(newPart('text'));
		return texts;
	}

	async function setLayout(section, name) {
		if (!name || name === section.layout) return;
		const slots = LAYOUTS[name].slots;
		if (!slots) {
			section.layout = name;
			return;
		}
		const keep = slots.includes('image') ? imageAndText(section.parts) : twoTexts(section.parts);
		const dropped = section.parts.filter((part) => !keep.includes(part));
		if (
			dropped.some(filled) &&
			!(await confirmer.ask({
				title: `Switch to ${LAYOUTS[name].label}?`,
				message: 'Parts that don’t fit this layout will be removed.',
				confirmLabel: 'Switch'
			}))
		) {
			section.revision++;
			return;
		}
		section.layout = name;
		section.parts = keep;
	}

	function addPart(section, kind) {
		section.parts.push(newPart(kind));
	}

	async function removePart(section, part) {
		if (
			filled(part) &&
			!(await confirmer.ask({
				title: 'Remove this part?',
				message: 'What you wrote or added here goes with it.',
				confirmLabel: 'Remove'
			}))
		)
			return;
		const at = section.parts.indexOf(part);
		if (at >= 0) section.parts.splice(at, 1);
	}

	function movePart(section, from, to) {
		if (to < 0 || to >= section.parts.length) return;
		const [part] = section.parts.splice(from, 1);
		section.parts.splice(to, 0, part);
	}

	const reorderable = (section) => section.layout === 'stack' || section.layout.startsWith('text-');
	const removable = (section) => section.layout === 'stack';
	const hasFiles = (event) => !!event.dataTransfer?.types.includes('Files');

	let dragged = null;

	function startPartDrag(event, section, part) {
		dragged = { section, part };
		event.dataTransfer.effectAllowed = 'move';
		event.dataTransfer.setData(PART_TYPE, String(part.key));
		const row = event.currentTarget.closest('.part');
		if (row) event.dataTransfer.setDragImage(row, 0, 0);
	}

	function overPart(event, section) {
		if (dragged?.section !== section) return;
		event.preventDefault();
		event.dataTransfer.dropEffect = 'move';
	}

	function dropPart(event, section, index) {
		if (dragged?.section !== section) return;
		event.preventDefault();
		movePart(section, section.parts.indexOf(dragged.part), index);
		dragged = null;
	}

	let fileInput;
	let pendingImage = null;

	function chooseImage(part) {
		pendingImage = part;
		fileInput.click();
	}

	function onFileChosen(event) {
		const file = event.currentTarget.files?.[0];
		event.currentTarget.value = '';
		if (file && pendingImage) attachImage(pendingImage, file);
	}

	function overImage(event, part) {
		if (!hasFiles(event)) return;
		event.preventDefault();
		part.over = true;
	}

	function leaveImage(part) {
		part.over = false;
	}

	function dropImage(event, part) {
		if (!hasFiles(event)) return;
		event.preventDefault();
		part.over = false;
		const file = event.dataTransfer.files[0];
		if (file) attachImage(part, file);
	}

	async function attachImage(part, file) {
		part.error = '';
		if (!file.type.startsWith('image/')) {
			part.error = 'Choose an image file.';
			return;
		}
		if (part.preview) URL.revokeObjectURL(part.preview);
		part.preview = URL.createObjectURL(file);
		part.busy = true;
		try {
			const { url } = await uploadImage(file);
			part.url = url;
		} catch (err) {
			part.error = err instanceof Error ? err.message : 'Could not upload this image.';
		} finally {
			part.busy = false;
			if (part.preview) {
				URL.revokeObjectURL(part.preview);
				part.preview = '';
			}
		}
	}

	function useLink(part) {
		part.error = '';
		let link;
		try {
			link = new URL(part.link.trim());
		} catch {
			part.error = 'Paste a full image link that starts with https://.';
			return;
		}
		if (link.protocol !== 'https:') {
			part.error = 'Image links must start with https://.';
			return;
		}
		part.url = link.href;
		part.link = '';
	}

	async function save() {
		error = '';
		tried = true;
		const message = problem();
		if (message) {
			error = message;
			return;
		}
		saving = true;
		try {
			await onsave({ topic, headline, dek, body });
		} catch (err) {
			error = err instanceof Error ? err.message : 'Could not save this story.';
		} finally {
			saving = false;
		}
	}

	const PART_HINT = { heading: 'Section head', text: 'Paragraph' };

	const confirmer = createConfirm();
</script>

{#snippet imageSlot(part)}
	<div class="part__body">
		<div
			class="drop"
			class:drop--over={part.over}
			class:drop--busy={part.busy}
			role="group"
			aria-label="Image drop zone"
			ondragover={(event) => overImage(event, part)}
			ondragleave={() => leaveImage(part)}
			ondrop={(event) => dropImage(event, part)}
		>
			{#if part.preview || part.url}
				<img src={part.preview || part.url} alt="" />
			{:else}
				<p class="drop__hint">Drop an image here</p>
			{/if}
			{#if part.busy}
				<span class="drop__status" role="status">Uploading…</span>
			{/if}
		</div>
		<div class="part__actions">
			<Button
				variant="outline"
				size="compact"
				disabled={part.busy}
				onclick={() => chooseImage(part)}
			>
				<Icon name="upload" size={18} />{part.url ? 'Replace image' : 'Choose image'}
			</Button>
		</div>
		<div class="part__link">
			<div class="part__field">
				<Input label="Or paste an https:// image link" bind:value={part.link} />
			</div>
			<Button
				variant="tertiary"
				size="compact"
				disabled={!part.link.trim()}
				onclick={() => useLink(part)}
			>
				Use link
			</Button>
		</div>
		<div class="part__field">
			<Input
				label="Alt text (describes the image)"
				bind:value={part.alt}
				error={tried && part.url && !part.alt.trim() ? 'Add alt text before saving.' : ''}
			/>
		</div>
		<div class="part__field">
			<Input label="Caption (optional)" bind:value={part.caption} />
		</div>
		{#if part.error}<p class="editor__error" role="alert">{part.error}</p>{/if}
	</div>
{/snippet}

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
		{#if !sections.length}
			<p class="editor__note">No story text yet. Readers see the summary only.</p>
		{/if}
		<div class="addbar">
			<Button variant="tertiary" size="compact" onclick={() => addSection(0)}>
				<Icon name="plus" size={18} />Add section
			</Button>
		</div>

		{#each sections as section, index (section.key)}
			<div
				class="block"
				in:fade|local={{ duration: motion(MOTION_MS) }}
				out:slide|local={{ duration: motion(MOTION_MS) }}
				animate:flip={{ duration: motion(MOTION_MS) }}
			>
				<div
					class="section"
					class:section--image={section.layout.startsWith('image-')}
					class:section--text={section.layout.startsWith('text-')}
					class:section--image-right={section.layout === 'image-right'}
					aria-label="Section {index + 1}"
				>
					<div class="section__bar">
						<div class="section__layout">
							{#key section.revision}
								<Select
									label="Layout"
									options={LAYOUT_LABELS}
									value={LAYOUTS[section.layout].label}
									onchange={(label) => setLayout(section, layoutNameFor(label))}
								/>
							{/key}
						</div>
						<Button
							variant="ghost"
							size="compact"
							shape="circle"
							aria-label="Move section up"
							disabled={index === 0}
							onclick={() => moveSection(index, index - 1)}
						>
							<span class="turn"><Icon name="chevron-down" size={18} /></span>
						</Button>
						<Button
							variant="ghost"
							size="compact"
							shape="circle"
							aria-label="Move section down"
							disabled={index === sections.length - 1}
							onclick={() => moveSection(index, index + 1)}
						>
							<Icon name="chevron-down" size={18} />
						</Button>
						<Button
							variant="ghost"
							size="compact"
							shape="circle"
							aria-label="Remove this section"
							onclick={() => removeSection(index)}
						>
							<Icon name="trash" size={18} />
						</Button>
					</div>

					<div class="section__parts">
						{#each section.parts as part, partIndex (part.key)}
							<div
								class="part"
								class:part--image={part.kind === 'image'}
								role="group"
								aria-label={part.kind === 'image' ? 'Image' : PART_HINT[part.kind]}
								in:fade|local={{ duration: motion(MOTION_MS) }}
								out:slide|local={{ duration: motion(MOTION_MS) }}
								animate:flip={{ duration: motion(MOTION_MS) }}
								ondragover={(event) => overPart(event, section)}
								ondrop={(event) => dropPart(event, section, partIndex)}
							>
								{#if reorderable(section)}
									<div class="part__tools">
										<Button
											variant="ghost"
											size="compact"
											shape="circle"
											draggable="true"
											aria-label="Drag to reorder"
											ondragstart={(event) => startPartDrag(event, section, part)}
											ondragend={() => (dragged = null)}
										>
											<Icon name="more" size={18} />
										</Button>
										<Button
											variant="ghost"
											size="compact"
											shape="circle"
											aria-label="Move part up"
											disabled={partIndex === 0}
											onclick={() => movePart(section, partIndex, partIndex - 1)}
										>
											<span class="turn"><Icon name="chevron-down" size={18} /></span>
										</Button>
										<Button
											variant="ghost"
											size="compact"
											shape="circle"
											aria-label="Move part down"
											disabled={partIndex === section.parts.length - 1}
											onclick={() => movePart(section, partIndex, partIndex + 1)}
										>
											<Icon name="chevron-down" size={18} />
										</Button>
									</div>
								{/if}

								{#if part.kind === 'image'}
									{@render imageSlot(part)}
								{:else}
									<div class="part__body">
										<div class="part__field">
											{#if part.kind === 'heading'}
												<Input label="Section head" bind:value={part.text} />
											{:else}
												<Input kind="multiline" rows={3} label="Paragraph" bind:value={part.text} />
											{/if}
										</div>
									</div>
								{/if}

								{#if removable(section)}
									<div class="part__tools">
										<Button
											variant="ghost"
											size="compact"
											shape="circle"
											aria-label="Remove this part"
											onclick={() => removePart(section, part)}
										>
											<Icon name="trash" size={18} />
										</Button>
									</div>
								{/if}
							</div>
						{/each}
					</div>

					{#if section.layout === 'stack'}
						<div class="section__adds">
							<Button variant="tertiary" size="compact" onclick={() => addPart(section, 'text')}>
								<Icon name="plus" size={18} />Paragraph
							</Button>
							<Button variant="tertiary" size="compact" onclick={() => addPart(section, 'heading')}>
								<Icon name="plus" size={18} />Section head
							</Button>
							<Button variant="tertiary" size="compact" onclick={() => addPart(section, 'image')}>
								<Icon name="plus" size={18} />Image
							</Button>
						</div>
					{/if}
				</div>

				<div class="addbar">
					<Button variant="tertiary" size="compact" onclick={() => addSection(index + 1)}>
						<Icon name="plus" size={18} />Add section
					</Button>
				</div>
			</div>
		{/each}
	</section>

	<input bind:this={fileInput} type="file" accept="image/*" hidden onchange={onFileChosen} />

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

<ConfirmDialog
	bind:open={confirmer.open}
	{...confirmer.options}
	onconfirm={confirmer.confirm}
	oncancel={confirmer.cancel}
/>

<style>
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

	.addbar {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.addbar::before,
	.addbar::after {
		content: '';
		flex: 1;
		height: 1px;
		background: var(--rt-line);
	}

	.block {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	.section {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 0.75rem;
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		background: var(--rt-paper);
	}
	.section__bar {
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}
	.section__layout {
		flex: 1;
		max-width: 16rem;
	}
	.section__parts {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.section--image .section__parts,
	.section--text .section__parts {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
		align-items: start;
	}
	.section--image-right .part--image {
		order: 2;
	}
	@media (max-width: 767px) {
		.section--image .section__parts,
		.section--text .section__parts {
			grid-template-columns: 1fr;
		}
	}
	.section__adds {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
	}

	.turn {
		display: inline-flex;
		transform: rotate(180deg);
	}

	.part {
		display: flex;
		align-items: flex-start;
		gap: 0.25rem;
		min-width: 0;
	}
	.part__body {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 0.5rem;
		min-width: 0;
	}
	.part__tools {
		display: flex;
		flex-direction: column;
	}
	.part__field {
		flex: 1;
		min-width: 0;
	}
	.part__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
	}
	.part__link {
		display: flex;
		align-items: flex-end;
		gap: 0.5rem;
	}

	.drop {
		position: relative;
		display: grid;
		place-items: center;
		aspect-ratio: 3 / 2;
		overflow: hidden;
		border: 1px dashed var(--rt-line);
		border-radius: var(--rt-radius-squircle-24);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
		transition:
			border-color 0.12s ease-out,
			background-color 0.12s ease-out;
	}
	.drop--over {
		border-color: var(--rt-blue-text);
		background: var(--rt-paper);
	}
	.drop img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.drop--busy img {
		opacity: 0.6;
	}
	.drop__hint,
	.drop__status {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
	}
	.drop__status {
		position: relative;
		padding: 0.25rem 0.75rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		color: var(--rt-ink);
	}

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
