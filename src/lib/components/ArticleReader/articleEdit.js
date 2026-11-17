export const LAYOUTS = {
	stack: { label: 'Stack', icon: 'rows', slots: null },
	'image-left': { label: 'Image left', icon: 'split', slots: ['image', 'text'] },
	'image-right': { label: 'Image right', icon: 'split', flip: true, slots: ['image', 'text'] },
	'text-left': { label: 'Text left', icon: 'text-left', slots: ['text', 'text'] },
	'text-right': { label: 'Text right', icon: 'text-right', slots: ['text', 'text'] }
};

export const LAYOUT_OPTIONS = Object.values(LAYOUTS).map(({ label, icon, flip }) => ({
	label,
	icon,
	flip
}));

export const layoutNameFor = (label) =>
	Object.keys(LAYOUTS).find((name) => LAYOUTS[name].label === label);

export const kindOf = (part) =>
	part && 'image' in part ? 'image' : part && 'heading' in part ? 'heading' : 'text';

export const blankPart = (kind) =>
	kind === 'image'
		? { image: { url: '', alt: '', caption: '' }, link: '' }
		: kind === 'heading'
			? { heading: '' }
			: { text: '' };

export const blankSection = () => ({
	layout: 'stack',
	parts: [blankPart('text')]
});

function withImageFields(part) {
	if (!part.image) return part;
	return { ...part, image: { url: '', alt: '', caption: '', ...part.image }, link: '' };
}

export const cloneSections = (sections) =>
	JSON.parse(JSON.stringify(sections ?? [])).map((section) => ({
		...section,
		parts: section.parts.map(withImageFields)
	}));

export const filled = (part) =>
	kindOf(part) === 'image' ? !!part.image.url : (part.heading ?? part.text ?? '').trim() !== '';

export const reorderable = (section) =>
	section.layout === 'stack' || section.layout.startsWith('text-');

export function moveItem(list, from, to) {
	if (from < 0 || to < 0 || from >= list.length || to >= list.length || from === to) return;
	const [item] = list.splice(from, 1);
	list.splice(to, 0, item);
}

export function setLayout(section, name) {
	const slots = LAYOUTS[name]?.slots;
	if (!slots) {
		section.layout = name;
		return;
	}
	const images = section.parts.filter((part) => kindOf(part) === 'image');
	const texts = section.parts.filter((part) => kindOf(part) === 'text');
	const keep = slots.includes('image')
		? [images[0] ?? blankPart('image'), texts[0] ?? blankPart('text')]
		: [texts[0] ?? blankPart('text'), texts[1] ?? blankPart('text')];
	section.layout = name;
	section.parts = keep;
}

const URL_PATTERN = /https?:\/\/[^\s<>"]+/g;
const TRAILING_PUNCTUATION = /[.,;:!?)\]]+$/;

export function hostOf(href) {
	try {
		return new URL(href).hostname.replace(/^www\./, '');
	} catch {
		return '';
	}
}

export function linkSegments(text) {
	const segments = [];
	let last = 0;
	for (const match of String(text ?? '').matchAll(URL_PATTERN)) {
		const href = match[0].replace(TRAILING_PUNCTUATION, '');
		const host = hostOf(href);
		if (!host) continue;
		if (match.index > last) segments.push({ text: text.slice(last, match.index) });
		segments.push({ href, label: host });
		last = match.index + href.length;
	}
	if (last < text.length) segments.push({ text: text.slice(last) });
	return segments;
}

function textParts(section, part) {
	const text = part.text.trim();
	const paragraphs =
		section.layout === 'stack'
			? text
					.split(/\n\s*\n/)
					.map((paragraph) => paragraph.trim())
					.filter(Boolean)
			: [text].filter(Boolean);
	return paragraphs.map((paragraph) => ({ text: paragraph }));
}

function cleanParts(section) {
	return section.parts.flatMap((part) => {
		const kind = kindOf(part);
		if (kind === 'image') {
			return part.image.url
				? [
						{
							image: {
								url: part.image.url,
								alt: part.image.alt.trim(),
								caption: part.image.caption.trim()
							}
						}
					]
				: [];
		}
		if (kind === 'heading') {
			const heading = part.heading.trim();
			return heading ? [{ heading }] : [];
		}
		return textParts(section, part);
	});
}

export function cleanBody(sections) {
	return sections
		.map((section) => ({ layout: section.layout, parts: cleanParts(section) }))
		.filter((section) => section.parts.length);
}

export function problem(sections, uploading = false) {
	if (uploading) return 'Wait for the image to finish uploading.';
	const broken = sections.findIndex((section) => {
		const slots = LAYOUTS[section.layout].slots;
		return slots && section.parts.some(filled) && !section.parts.every(filled);
	});
	if (broken !== -1) {
		return `Section ${broken + 1} is ${LAYOUTS[sections[broken].layout].label}: fill in both parts, or remove it.`;
	}
	const unlabeled = sections.some((section) =>
		section.parts.some(
			(part) => kindOf(part) === 'image' && part.image.url && !part.image.alt.trim()
		)
	);
	return unlabeled ? 'Add alt text to every image before saving.' : '';
}
