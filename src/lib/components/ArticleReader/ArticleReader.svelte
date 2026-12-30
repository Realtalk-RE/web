<script>
	import Skeleton from '../Skeleton/Skeleton.svelte';
	import { highlight } from '../Highlight/highlight.js';
	import { tick } from 'svelte';
	import Avatar from '../Avatar/Avatar.svelte';
	import Badge from '../Badge/Badge.svelte';
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';
	import Input from '../Input/Input.svelte';
	import Logo from '../Logo/Logo.svelte';
	import Select from '../Select/Select.svelte';
	import Tag from '../Tag/Tag.svelte';
	import {
		LAYOUTS,
		LAYOUT_OPTIONS,
		blankPart,
		blankSection,
		kindOf,
		layoutNameFor,
		linkSegments,
		reorderable,
		setLayout
	} from './articleEdit.js';
	import { reorder } from './reorderMotion.js';

	let {
		variant = 'page',
		section = '',
		market = '',
		sentiment = '',
		sentimentLabel = '',
		headline = $bindable(''),
		dek = $bindable(''),
		author = '',
		authorHref = '',
		avatarSrc = '',
		meta = '',
		image = '',
		imageAlt = '',
		caption = '',
		body = [],
		sections = $bindable([]),
		editing = false,
		uploading = $bindable(false),
		onupload,
		sourcesLabel = '',
		sourcesHref = '#',
		note = '',
		verified = false,
		saved = false,
		loading = false,
		onback,
		onsave,
		onshare,
		onmore,
		ondownload,
		children
	} = $props();

	const thread = $derived(variant === 'thread');
	const phone = $derived(variant === 'phone');
	const articleSections = $derived(
		editing || sections.length
			? sections
			: body.length
				? [{ layout: 'stack', parts: body.map(legacyPart) }]
				: []
	);

	const LOADING_PARAGRAPHS = 4;
	const MISSING_IMAGE_TEXT = 'Add an image';
	let pendingFocus = null;
	let dragged = null;
	let fileInput = $state();
	let uploadTarget = null;
	let busyImages = $state(new Set());
	$effect(() => {
		uploading = busyImages.size > 0;
	});

	function editable(node, { get, set, token }) {
		node.textContent = get();
		const onInput = () => set(node.textContent ?? '');
		node.addEventListener('input', onInput);
		if (token && pendingFocus === token) {
			pendingFocus = null;
			node.focus();
		}
		return { destroy: () => node.removeEventListener('input', onInput) };
	}

	function addSectionAt(at) {
		sections.splice(at, 0, blankSection());
	}

	function addPart(block, kind, at = block.parts.length) {
		const part = blankPart(kind);
		block.parts.splice(at, 0, part);
		pendingFocus = block.parts[at];
		return tick();
	}

	function removeAt(list, index) {
		list.splice(index, 1);
	}

	function onEnter(event, block, index) {
		if (event.key !== 'Enter' || event.shiftKey || block.layout !== 'stack') return;
		event.preventDefault();
		addPart(block, 'text', index + 1);
	}

	function pickLayout(block, label) {
		const name = layoutNameFor(label);
		if (name) setLayout(block, name);
	}

	const scopeOf = (element, kind) =>
		kind === 'part' ? element.closest('.rt-reader__block') : element.closest('.rt-reader');

	function stepItem(event, list, from, to, kind) {
		reorder(list, from, to, scopeOf(event.currentTarget, kind), kind);
	}

	function startDrag(event, list, item) {
		dragged = { list, item };
		event.dataTransfer.effectAllowed = 'move';
		event.dataTransfer.setData('application/x-rt-edit', '');
		const lifted = event.currentTarget.closest('[data-flip]');
		requestAnimationFrame(() => lifted?.classList.add('rt-reader__lifted'));
	}

	function endDrag(event) {
		dragged = null;
		event.currentTarget.closest('[data-flip]')?.classList.remove('rt-reader__lifted');
	}

	function overDrop(event, list) {
		if (dragged?.list !== list) return;
		event.preventDefault();
		event.dataTransfer.dropEffect = 'move';
	}

	function dropOn(event, list, index, kind) {
		if (dragged?.list !== list) return;
		event.preventDefault();
		event.stopPropagation();
		const from = list.indexOf(dragged.item);
		dragged = null;
		document.querySelector('.rt-reader__lifted')?.classList.remove('rt-reader__lifted');
		reorder(list, from, index, scopeOf(event.currentTarget, kind), kind, { anticipate: false });
	}

	function chooseImage(part) {
		uploadTarget = part;
		fileInput.click();
	}

	function onFileChosen(event) {
		const file = event.currentTarget.files?.[0];
		event.currentTarget.value = '';
		if (file && uploadTarget) attachImage(uploadTarget, file);
	}

	function dropImage(event, part) {
		const file = event.dataTransfer?.files?.[0];
		if (!file) return;
		event.preventDefault();
		attachImage(part, file);
	}

	async function attachImage(part, file) {
		if (!file.type.startsWith('image/')) {
			part.error = 'Choose an image file.';
			return;
		}
		part.error = '';
		busyImages.add(part);
		busyImages = new Set(busyImages);
		try {
			const { url } = await onupload(file);
			part.image.url = url;
		} catch (err) {
			part.error = err instanceof Error ? err.message : 'Could not upload this image.';
		} finally {
			busyImages.delete(part);
			busyImages = new Set(busyImages);
		}
	}

	function useLink(part) {
		part.error = '';
		let link;
		try {
			link = new URL((part.link ?? '').trim());
		} catch {
			part.error = 'Paste a full image link that starts with https://.';
			return;
		}
		if (link.protocol !== 'https:') {
			part.error = 'Image links must start with https://.';
			return;
		}
		part.image.url = link.href;
		part.link = '';
	}

	function legacyPart(item) {
		return typeof item === 'string' ? { text: item } : item;
	}

	function imageOf(block) {
		return block.parts.find((part) => part.image);
	}

	function textOf(block) {
		return block.parts.filter((part) => !part.image);
	}

	let headlineEl = $state();
	let pastHeadline = $state(false);
	$effect(() => {
		if (!phone || !headlineEl || typeof IntersectionObserver === 'undefined') return;
		let root = headlineEl.parentElement;
		while (root && !/(auto|scroll)/.test(getComputedStyle(root).overflowY)) root = root.parentElement;
		const observer = new IntersectionObserver(
			([entry]) =>
				(pastHeadline =
					!entry.isIntersecting && entry.boundingClientRect.top < (entry.rootBounds?.top ?? 0) + 56),
			{ root: root ?? null, rootMargin: '-56px 0px 0px 0px' }
		);
		observer.observe(headlineEl);
		return () => observer.disconnect();
	});
</script>

{#snippet marketTag()}
	<Tag kind="city" size="plain" label={market}>
		{#if sentiment}<Tag kind="sentiment" direction={sentiment} label={sentimentLabel} />{/if}
	</Tag>
{/snippet}

{#snippet authorName()}
	{#if authorHref}
		<a class="rt-reader__author-link" href={authorHref}><b>{author}</b></a>
	{:else}
		<b>{#if loading}<Skeleton width="7rem" />{:else}{author}{/if}</b>
	{/if}
{/snippet}

{#snippet authorBar()}
	<div class="rt-reader__author">
		{#if loading}
			<Skeleton kind="circle" height={thread ? '2rem' : '2.5rem'} />
		{:else if avatarSrc}
			<Avatar src={avatarSrc} seed={author} alt="" stock={false} size={thread ? 32 : 40} />
		{:else}
			<span class="rt-reader__mark" aria-hidden="true"
				><Logo kind="tile" size={thread ? 32 : 40} /></span
			>
		{/if}
		<span class="rt-reader__who">{@render authorName()}<span>{#if loading}<Skeleton width="9rem" />{:else}{meta}{/if}</span></span>
		{#if thread}
			{#if sourcesLabel}
				<a class="rt-reader__sources" href={sourcesHref}
					>{sourcesLabel}<Icon name="chevron-right" size={16} /></a
				>
			{/if}
		{:else}
			<button type="button" class="rt-reader__icon" aria-label="Save" onclick={onsave}
				><Icon name="bookmark" size={18} /></button
			>
			<button type="button" class="rt-reader__icon" aria-label="Share" onclick={onshare}
				><Icon name="share" size={18} /></button
			>
		{/if}
	</div>
{/snippet}

{#snippet figureView(src, alt, figcaption)}
	<figure class="rt-reader__figure">
		<img src={src} alt={alt ?? ''} />
		{#if figcaption}<figcaption>{figcaption}</figcaption>{/if}
	</figure>
{/snippet}

{#snippet richText(text)}
	{#each linkSegments(text) as segment, i (i)}
		{#if segment.href}
			<a class="rt-reader__ref" href={segment.href} target="_blank" rel="noopener noreferrer"
				>{segment.label}</a
			>
		{:else}
			{segment.text}
		{/if}
	{/each}
{/snippet}

{#snippet headlineView()}
	{#if editing}
		<h1
			class="rt-reader__headline rt-reader__edit"
			bind:this={headlineEl}
			contenteditable="plaintext-only"
			aria-label="Headline"
			data-placeholder="Headline"
			use:editable={{ get: () => headline, set: (value) => (headline = value) }}
		></h1>
	{:else}
		<h1 class="rt-reader__headline" bind:this={headlineEl}>{#if loading}<Skeleton lines={2} />{:else}<span class="rt-highlight" use:highlight>{headline}</span>{/if}</h1>
	{/if}
{/snippet}

{#snippet dekView()}
	{#if editing}
		<p
			class="rt-reader__dek rt-reader__edit"
			contenteditable="plaintext-only"
			aria-label="Summary"
			data-placeholder="Summary"
			use:editable={{ get: () => dek, set: (value) => (dek = value) }}
		></p>
	{:else if loading}
		<p class="rt-reader__dek"><Skeleton lines={2} /></p>
	{:else if dek}
		<p class="rt-reader__dek">{dek}</p>
	{/if}
{/snippet}

{#snippet imageEditor(part)}
	<figure class="rt-reader__figure">
		<div
			class="rt-reader__drop"
			class:rt-reader__drop--busy={busyImages.has(part)}
			role="group"
			aria-label="Image drop zone"
			ondragover={(event) => event.dataTransfer?.types.includes('Files') && event.preventDefault()}
			ondrop={(event) => dropImage(event, part)}
		>
			{#if part.image.url}
				<img src={part.image.url} alt={part.image.alt} />
			{:else}
				<span>{MISSING_IMAGE_TEXT}</span>
			{/if}
			{#if busyImages.has(part)}<span class="rt-reader__uploading" role="status">Uploading…</span>{/if}
		</div>
		<div class="rt-reader__image-actions">
			<Button
				variant="tertiary"
				size="compact"
				disabled={busyImages.has(part)}
				onclick={() => chooseImage(part)}
			>
				<Icon name="upload" size={18} />{part.image.url ? 'Replace image' : 'Choose image'}
			</Button>
		</div>
		<div class="rt-reader__image-link">
			<Input label="Or paste an https:// image link" bind:value={part.link} />
			<Button
				variant="tertiary"
				size="compact"
				disabled={!(part.link ?? '').trim()}
				onclick={() => useLink(part)}>Use link</Button
			>
		</div>
		<Input label="Alt text (describes the image)" bind:value={part.image.alt} />
		{#if part.error}<p class="rt-reader__error" role="alert">{part.error}</p>{/if}
		<figcaption
			class="rt-reader__edit"
			contenteditable="plaintext-only"
			aria-label="Caption"
			data-placeholder="Caption (optional)"
			use:editable={{ get: () => part.image.caption, set: (value) => (part.image.caption = value) }}
		></figcaption>
	</figure>
{/snippet}

{#snippet partTools(block, index)}
	<div class="rt-reader__tools">
		{#if reorderable(block)}
			<Button
				variant="ghost"
				size="small"
				shape="circle"
				draggable="true"
				aria-label="Drag to reorder"
				title="Drag to reorder"
				ondragstart={(event) => startDrag(event, block.parts, block.parts[index])}
				ondragend={endDrag}
			>
				<Icon name="grip" size={18} />
			</Button>
			<Button
				variant="ghost"
				size="small"
				shape="circle"
				aria-label="Move up"
				title="Move up"
				disabled={index === 0}
				onclick={(event) => stepItem(event, block.parts, index, index - 1, 'part')}
			>
				<span class="rt-reader__turn"><Icon name="chevron-down" size={18} /></span>
			</Button>
			<Button
				variant="ghost"
				size="small"
				shape="circle"
				aria-label="Move down"
				title="Move down"
				disabled={index === block.parts.length - 1}
				onclick={(event) => stepItem(event, block.parts, index, index + 1, 'part')}
			>
				<Icon name="chevron-down" size={18} />
			</Button>
		{/if}
		{#if block.layout === 'stack'}
			<Button
				variant="ghost"
				size="small"
				shape="circle"
				aria-label="Remove"
				title="Remove"
				onclick={() => removeAt(block.parts, index)}
			>
				<Icon name="trash" size={18} />
			</Button>
		{/if}
	</div>
{/snippet}

{#snippet partView(part, block, index)}
	{#if editing && block}
		<div
			class="rt-reader__editpart"
			data-flip="part"
			role="group"
			aria-label={kindOf(part) === 'image' ? 'Image' : kindOf(part) === 'heading' ? 'Section head' : 'Paragraph'}
			ondragover={(event) => overDrop(event, block.parts)}
			ondrop={(event) => dropOn(event, block.parts, index, 'part')}
		>
			{@render partTools(block, index)}
			{#if kindOf(part) === 'image'}
				{@render imageEditor(part)}
			{:else if kindOf(part) === 'heading'}
				<h2
					class="rt-reader__heading rt-reader__edit"
					contenteditable="plaintext-only"
					aria-label="Section head"
					data-placeholder="Section head"
					use:editable={{
						get: () => part.heading,
						set: (value) => (part.heading = value),
						token: part
					}}
				></h2>
			{:else}
				<p
					class="rt-reader__body rt-reader__edit"
					contenteditable="plaintext-only"
					aria-label="Paragraph"
					data-placeholder="Write a paragraph"
					onkeydown={(event) => onEnter(event, block, index)}
					use:editable={{
						get: () => part.text,
						set: (value) => (part.text = value),
						token: part
					}}
				></p>
			{/if}
		</div>
	{:else if part?.image}
		{@render figureView(part.image.url, part.image.alt, part.image.caption)}
	{:else if part?.heading}
		<h2 class="rt-reader__heading">{part.heading}</h2>
	{:else if part?.text}
		<p class="rt-reader__body">{@render richText(part.text)}</p>
	{/if}
{/snippet}

{#snippet editableParts(block)}
	{#each block.parts as part, i (part)}
		{#if block.layout === 'stack'}
			{@render partView(part, block, i)}
		{:else}
			<div class="rt-reader__split-text">{@render partView(part, block, i)}</div>
		{/if}
	{/each}
{/snippet}

{#snippet blockView(block)}
	{#if block.layout === 'image-left' || block.layout === 'image-right'}
		<div class="rt-reader__block rt-reader__block--split rt-reader__block--{block.layout}">
			{#if block.layout === 'image-left'}{@render partView(imageOf(block))}{/if}
			<div class="rt-reader__split-text">
				{#each textOf(block) as part, i (i)}{@render partView(part)}{/each}
			</div>
			{#if block.layout === 'image-right'}{@render partView(imageOf(block))}{/if}
		</div>
	{:else if block.layout === 'text-left' || block.layout === 'text-right'}
		<div class="rt-reader__block rt-reader__block--split rt-reader__block--{block.layout}">
			{#each block.parts as part, i (i)}
				<div class="rt-reader__split-text">{@render partView(part)}</div>
			{/each}
		</div>
	{:else}
		<div class="rt-reader__block rt-reader__block--stack">
			{#each block.parts as part, i (i)}{@render partView(part)}{/each}
		</div>
	{/if}
{/snippet}

{#snippet addSectionBar(at)}
	<div class="rt-reader__addbar">
		<Button variant="tertiary" size="compact" onclick={() => addSectionAt(at)}>
			<Icon name="plus" size={18} />Add section
		</Button>
	</div>
{/snippet}

{#snippet editBlock(block, index)}
	<div
		class="rt-reader__editblock"
		data-flip="section"
		role="group"
		aria-label="Section {index + 1}"
		ondragover={(event) => overDrop(event, sections)}
		ondrop={(event) => dropOn(event, sections, index, 'section')}
	>
		<div class="rt-reader__blockbar">
			<div class="rt-reader__blockgroup">
			<Button
				variant="ghost"
				size="compact"
				shape="circle"
				draggable="true"
				aria-label="Drag section to reorder"
				title="Drag section to reorder"
				ondragstart={(event) => startDrag(event, sections, block)}
				ondragend={endDrag}
			>
				<Icon name="grip" size={18} />
			</Button>
			<div class="rt-reader__layout">
				<Select
					label="Layout"
					options={LAYOUT_OPTIONS}
					value={LAYOUTS[block.layout].label}
					onchange={(label) => pickLayout(block, label)}
				/>
			</div>
			</div>
			<div class="rt-reader__blockgroup">
			<Button
				variant="ghost"
				size="compact"
				shape="circle"
				aria-label="Move section up"
				title="Move section up"
				disabled={index === 0}
				onclick={(event) => stepItem(event, sections, index, index - 1, 'section')}
			>
				<span class="rt-reader__turn"><Icon name="chevron-down" size={18} /></span>
			</Button>
			<Button
				variant="ghost"
				size="compact"
				shape="circle"
				aria-label="Move section down"
				title="Move section down"
				disabled={index === sections.length - 1}
				onclick={(event) => stepItem(event, sections, index, index + 1, 'section')}
			>
				<Icon name="chevron-down" size={18} />
			</Button>
			<Button
				variant="ghost"
				size="compact"
				shape="circle"
				aria-label="Delete section"
				title="Delete section"
				onclick={() => removeAt(sections, index)}
			>
				<Icon name="trash" size={18} />
			</Button>
					</div>
		</div>
		<div
			class="rt-reader__block {block.layout === 'stack'
				? 'rt-reader__block--stack'
				: `rt-reader__block--split rt-reader__block--${block.layout}`}"
		>
			{#if block.layout === 'image-left' || block.layout === 'image-right'}
				{#each block.parts as part, i (part)}
					<div class="rt-reader__split-text" class:rt-reader__slot--last={kindOf(part) === 'image' && block.layout === 'image-right'}>
						{@render partView(part, block, i)}
					</div>
				{/each}
			{:else}
				{@render editableParts(block)}
			{/if}
		</div>
		{#if block.layout === 'stack'}
			<div class="rt-reader__adds">
				<Button variant="tertiary" size="compact" onclick={() => addPart(block, 'text')}>
					<Icon name="plus" size={18} />Paragraph
				</Button>
				<Button variant="tertiary" size="compact" onclick={() => addPart(block, 'heading')}>
					<Icon name="plus" size={18} />Section head
				</Button>
				<Button variant="tertiary" size="compact" onclick={() => addPart(block, 'image')}>
					<Icon name="plus" size={18} />Image
				</Button>
			</div>
		{/if}
		{@render addSectionBar(index + 1)}
	</div>
{/snippet}

{#snippet articleBody()}
	{#if editing}
		{@render addSectionBar(0)}
		{#each articleSections as block, i (block)}{@render editBlock(block, i)}{/each}
		<input bind:this={fileInput} type="file" accept="image/*" hidden onchange={onFileChosen} />
	{:else if loading}
		{#each { length: LOADING_PARAGRAPHS }, i (i)}
			<p class="rt-reader__body"><Skeleton lines={4} /></p>
		{/each}
	{:else}
		{#each articleSections as block, i (i)}{@render blockView(block)}{/each}
	{/if}
{/snippet}

<article class="rt-reader rt-reader--{variant}">
	{#if phone}
		<div class="rt-reader__bar">
			<button type="button" class="rt-reader__icon rt-reader__icon--bare" aria-label="Back" onclick={onback}
				><Icon name="arrow-left" size={22} /></button
			>
			<span class="rt-reader__bar-title" aria-hidden={!pastHeadline}>{pastHeadline ? headline : ''}</span>
			{#if !pastHeadline}
				<button type="button" class="rt-reader__icon rt-reader__icon--bare" aria-label="Share" onclick={onshare}
					><Icon name="share" size={20} /></button
				>
				<button
					type="button"
					class="rt-reader__icon rt-reader__icon--bare"
					aria-label="Download for offline"
					onclick={ondownload}><Icon name="download" size={20} /></button
				>
			{/if}
			<button
				type="button"
				class="rt-reader__icon rt-reader__icon--bare"
				class:rt-reader__icon--on={saved}
				aria-label={saved ? 'Saved' : 'Save'}
				aria-pressed={saved}
				onclick={onsave}><Icon name="bookmark" size={20} weight={saved ? 'fill' : 'regular'} /></button
			>
		</div>
		<div class="rt-reader__top">
			{@render headlineView()}
			{@render dekView()}
			<div class="rt-reader__author">
				{#if loading}
					<Skeleton kind="circle" height="2.75rem" />
				{:else if avatarSrc}
					<Avatar src={avatarSrc} seed={author} alt="" stock={false} size={44} />
				{:else}
					<span class="rt-reader__mark" aria-hidden="true"><Logo kind="tile" size={44} /></span>
				{/if}
				<span class="rt-reader__who"
					><span class="rt-reader__name">{@render authorName()}{#if verified}<Badge kind="verified-owner" />{/if}</span><span>{#if loading}<Skeleton width="9rem" />{:else}{meta}{/if}</span></span
				>
			</div>
		</div>
		{#if loading}<span class="rt-reader__bleed"><Skeleton kind="block" /></span>
		{:else if image}<img class="rt-reader__bleed" src={image} alt={imageAlt} />{/if}
		<div class="rt-reader__text">
			{@render articleBody()}
			{@render children?.()}
			{#if sourcesLabel}
				<a class="rt-reader__sources rt-reader__sources--wide" href={sourcesHref}
					>{sourcesLabel}<Icon name="chevron-right" size={18} /></a
				>
			{/if}
			{#if note}<p class="rt-reader__note">{note}</p>{/if}
		</div>
	{:else if thread}
		<div class="rt-reader__toolbar">
			<button
				type="button"
				class="rt-reader__icon rt-reader__icon--bare"
				aria-label="Back"
				onclick={onback}><Icon name="arrow-left" size={22} /></button
			>
			<span class="rt-reader__spacer"></span>
			<button
				type="button"
				class="rt-reader__icon rt-reader__icon--bare"
				aria-label="Save"
				onclick={onsave}><Icon name="bookmark" size={20} /></button
			>
			<button
				type="button"
				class="rt-reader__icon rt-reader__icon--bare"
				aria-label="Share"
				onclick={onshare}><Icon name="share" size={20} /></button
			>
			<button
				type="button"
				class="rt-reader__icon rt-reader__icon--bare"
				aria-label="More"
				onclick={onmore}><Icon name="more" size={20} /></button
			>
		</div>
		{#if market}<span class="rt-reader__market">{@render marketTag()}</span>{/if}
		{@render headlineView()}
		{#if editing}{@render dekView()}{/if}
		{@render articleBody()}
		{@render authorBar()}
		{#if note}<p class="rt-reader__note">{note}</p>{/if}
	{:else}
		<div class="rt-reader__gutter">
			{#if section}<span class="rt-reader__section">{section}</span>{/if}
			{#if market}{@render marketTag()}{/if}
		</div>
		<div class="rt-reader__column">
			{@render headlineView()}
			{@render dekView()}
			{@render authorBar()}
			{#if image}
				{@render figureView(image, imageAlt, caption)}
			{/if}
			{@render articleBody()}
		</div>
	{/if}
</article>

<style>
	.rt-reader {
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
	}

	.rt-reader--page {
		display: grid;
		grid-template-columns: 15rem minmax(0, 51.25rem);
		gap: 2rem;
	}

	.rt-reader--thread {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}

	.rt-reader__gutter {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.5rem;
	}

	.rt-reader__section {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink-2);
	}

	.rt-reader__column {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
	}

	.rt-reader__headline {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}

	.rt-reader__dek {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		color: var(--rt-ink-2);
	}

	.rt-reader__body {
		margin: 0;
		line-height: var(--rt-title-line);
	}

	.rt-reader__author {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding: 0.75rem 0;
		border-top: 1px solid var(--rt-line);
		border-bottom: 1px solid var(--rt-line);
	}

	.rt-reader--thread .rt-reader__author {
		padding: 0.25rem 0 0;
		border: 0;
	}

	.rt-reader__mark {
		flex: none;
		width: 2.5rem;
		height: 2.5rem;
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--rt-ink);
	}

	.rt-reader--thread .rt-reader__mark {
		width: 2rem;
		height: 2rem;
	}

	.rt-reader__who {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
	}

	.rt-reader__who b {
		font-weight: 600;
	}

	.rt-reader__who .rt-reader__name {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		font-size: inherit;
		color: var(--rt-ink);
	}

	.rt-reader__author-link {
		align-self: flex-start;
		color: var(--rt-ink);
		text-decoration: none;
	}

	@media (hover: hover) {
		.rt-reader__author-link:hover b {
			text-decoration: underline;
		}
	}

	.rt-reader__author-link:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-reader__who span,
	.rt-reader__market,
	.rt-reader__note,
	.rt-reader__figure figcaption {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-reader__icon {
		flex: none;
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: var(--rt-wash);
		color: var(--rt-ink);
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
	}

	.rt-reader__icon--bare {
		background: none;
	}

	.rt-reader__icon:focus-visible,
	.rt-reader__sources:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-reader__toolbar {
		display: flex;
		align-items: center;
		margin: 0 -0.75rem;
	}

	.rt-reader__spacer {
		flex: 1;
	}

	.rt-reader__market {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.rt-reader__sources {
		position: relative;
		flex: none;
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		height: 2.25rem;
		padding: 0 var(--rt-space-4);
		border-radius: var(--rt-radius-pill);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		color: var(--rt-ink);
		font-size: var(--rt-meta-size);
		font-weight: 600;
		text-decoration: none;
	}

	.rt-reader__sources::after {
		content: '';
		position: absolute;
		inset: -0.25rem 0;
	}

	.rt-reader__figure {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		margin: 0;
	}

	.rt-reader__figure img {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 9;
		object-fit: cover;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}

	.rt-reader__note {
		margin: 0;
	}

	.rt-reader__block--stack {
		display: contents;
	}

	.rt-reader__block--split {
		display: grid;
		gap: 1rem;
		align-items: start;
	}

	.rt-reader__block--image-left,
	.rt-reader__block--image-right {
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
	}

	.rt-reader__block--text-left {
		grid-template-columns: minmax(0, 1fr) minmax(0, 2fr);
	}

	.rt-reader__block--text-right {
		grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
	}

	.rt-reader__split-text {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		min-width: 0;
	}

	.rt-reader__block:first-child > .rt-reader__heading:first-child,
	.rt-reader__split-text > .rt-reader__heading:first-child {
		margin-top: 0;
	}

	.rt-reader--phone {
		display: flex;
		flex-direction: column;
	}

	.rt-reader--phone .rt-reader__block--split {
		grid-template-columns: minmax(0, 1fr);
	}

	.rt-reader__bar {
		position: sticky;
		top: 0;
		z-index: var(--rt-z-raised);
		display: flex;
		align-items: center;
		gap: 0.25rem;
		padding: 0.25rem 0.5rem 0.25rem 0.75rem;
		background: var(--rt-screen);
		border-bottom: 1px solid var(--rt-line);
	}

	.rt-reader__bar-title {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-weight: 600;
	}

	.rt-reader__icon--on {
		color: var(--rt-blue-text);
	}

	.rt-reader__top {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 1.5rem var(--rt-space-5) var(--rt-space-5);
	}

	.rt-reader--phone .rt-reader__dek {
		font-size: var(--rt-body-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-body-tracking);
	}

	.rt-reader--phone .rt-reader__author {
		padding: 0.5rem 0 0;
		border: 0;
	}

	.rt-reader--phone .rt-reader__mark {
		width: 2.75rem;
		height: 2.75rem;
	}

	.rt-reader--phone .rt-reader__who b {
		display: inline-flex;
		align-items: center;
		gap: 0.125rem;
	}

	.rt-reader__bleed {
		display: block;
		width: 100%;
		height: 16.25rem;
		object-fit: cover;
	}

	.rt-reader__text {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 1.5rem var(--rt-space-5) 3rem;
	}

	.rt-reader__heading {
		margin: 0.75rem 0 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}

	.rt-reader__sources--wide {
		justify-content: space-between;
		height: 3.25rem;
		margin-top: 0.5rem;
		padding: 0 1rem;
		font-size: var(--rt-body-size);
	}

	.rt-reader__ref {
		color: var(--rt-blue-text);
		text-decoration: underline;
		text-underline-offset: 0.15em;
		overflow-wrap: anywhere;
	}

	.rt-reader__ref:focus-visible,
	.rt-reader__edit:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-reader__edit {
		min-height: 1.5em;
		border-radius: 2px;
		padding-inline: var(--rt-container-inset, 0rem);
		margin-inline: calc(-1 * var(--rt-container-inset, 0rem));
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	@media (hover: hover) {
		.rt-reader__edit:hover {
			background: var(--rt-wash);
		}
	}

	.rt-reader__edit:empty::before {
		content: attr(data-placeholder);
		color: var(--rt-ink-2);
	}

	.rt-reader__editblock {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 0.5rem var(--rt-container-inset, 0.5rem);
		margin-inline: calc(-1 * var(--rt-container-inset, 0rem));
		border: 1px dashed var(--rt-line);
		border-inline-width: 0;
		border-radius: 2px;
	}

	.rt-reader__editblock:hover,
	.rt-reader__editblock:focus-within {
		border-color: var(--rt-blue);
	}

	.rt-reader__blockbar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
	}

	.rt-reader__blockgroup {
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}

	.rt-reader__layout {
		width: 14rem;
	}

	.rt-reader__editblock .rt-reader__block--stack {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}

	.rt-reader__slot--last {
		order: 2;
	}

	.rt-reader__editpart {
		position: relative;
		min-width: 0;
	}

	.rt-reader__tools {
		position: absolute;
		top: -1.25rem;
		right: 0;
		z-index: var(--rt-z-raised);
		display: flex;
		gap: 0.125rem;
		padding: 0.125rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
		opacity: 0;
		transition: opacity var(--rt-motion-press) ease-out;
	}

	.rt-reader__editpart:hover > .rt-reader__tools,
	.rt-reader__editpart:focus-within > .rt-reader__tools {
		opacity: 1;
	}

	@media (hover: none) {
		.rt-reader__tools {
			opacity: 1;
		}
	}

	.rt-reader__tools:empty {
		display: none;
	}

	.rt-reader__tools [draggable='true'],
	.rt-reader__blockbar [draggable='true'] {
		cursor: grab;
	}

	.rt-reader__tools [draggable='true']:active,
	.rt-reader__blockbar [draggable='true']:active {
		cursor: grabbing;
	}

	.rt-reader__lifted {
		opacity: 0.45;
		transition: opacity var(--rt-motion-press) ease-out;
	}

	@media (prefers-reduced-motion: reduce) {
		.rt-reader__lifted {
			transition: none;
		}
	}

	.rt-reader__turn {
		display: inline-flex;
		transform: rotate(180deg);
	}

	.rt-reader__adds,
	.rt-reader__image-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
	}

	.rt-reader__addbar {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	.rt-reader__addbar::before,
	.rt-reader__addbar::after {
		content: '';
		flex: 1;
		height: 1px;
		background: var(--rt-line);
	}

	.rt-reader__image-link {
		display: flex;
		align-items: flex-end;
		gap: 0.5rem;
	}

	.rt-reader__image-link > :first-child {
		flex: 1;
		min-width: 0;
	}

	.rt-reader__drop {
		position: relative;
		display: grid;
		place-items: center;
		aspect-ratio: 16 / 9;
		overflow: hidden;
		border: 1px dashed var(--rt-line);
		border-radius: 2px;
		background: var(--rt-wash);
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
	}

	.rt-reader__drop img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.rt-reader__drop--busy img {
		opacity: 0.6;
	}

	.rt-reader__uploading {
		position: relative;
		padding: 0.25rem 0.75rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-paper);
		color: var(--rt-ink);
	}

	.rt-reader__error {
		margin: 0;
		color: var(--rt-error);
		font-size: var(--rt-meta-size);
	}

	@media (max-width: 767px) {
		.rt-reader--page {
			grid-template-columns: minmax(0, 1fr);
			gap: 1rem;
		}

		.rt-reader__block--split {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
