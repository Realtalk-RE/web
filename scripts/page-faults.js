export function pageFaults() {
	const OFF_CENTER_PX = 2.5;
	const HUGGING_PX = 28;
	const HEIGHT_SLACK_PX = 2;
	const PILL = { minHeight: 18, maxHeight: 60, minWidth: 24 };

	const faults = [];
	const nameOf = (el) =>
		[...el.classList].filter((name) => !name.startsWith('svelte-')).join('.') ||
		el.tagName.toLowerCase();
	const words = (el) => el.textContent.trim().replace(/\s+/g, ' ').slice(0, 40);
	const add = (kind, el, detail) => faults.push({ kind, at: nameOf(el), text: words(el), detail });
	const isVisible = (el) =>
		el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) &&
		el.getBoundingClientRect().width > 0;

	const isPill = (el, box, style) => {
		if (box.height < PILL.minHeight || box.height > PILL.maxHeight || box.width < PILL.minWidth)
			return false;
		if (parseFloat(style.borderTopLeftRadius) < box.height / 2 - 2) return false;
		const painted =
			style.backgroundColor !== 'rgba(0, 0, 0, 0)' ||
			parseFloat(style.borderTopWidth) > 0 ||
			style.boxShadow !== 'none';
		return painted && el.textContent.trim().length > 0;
	};

	const contentBox = (el) => {
		const boxes = [...el.childNodes].flatMap((node) => {
			if (node.nodeType === Node.TEXT_NODE && !node.textContent.trim()) return [];
			if (node.nodeType === Node.ELEMENT_NODE) {
				const { position, display } = getComputedStyle(node);
				if (position === 'absolute' || position === 'fixed') return [];
				if (display !== 'contents')
					return [node.getBoundingClientRect()].filter((box) => box.width && box.height);
			} else if (node.nodeType !== Node.TEXT_NODE) return [];
			const range = document.createRange();
			range.selectNode(node);
			return [range.getBoundingClientRect()].filter((box) => box.width && box.height);
		});
		if (!boxes.length) return null;
		return {
			left: Math.min(...boxes.map((box) => box.left)),
			right: Math.max(...boxes.map((box) => box.right)),
			top: Math.min(...boxes.map((box) => box.top)),
			bottom: Math.max(...boxes.map((box) => box.bottom))
		};
	};

	for (const el of document.querySelectorAll('a, button, span, div, b, label')) {
		const box = el.getBoundingClientRect();
		const style = getComputedStyle(el);
		if (!isPill(el, box, style) || !isVisible(el)) continue;
		if (style.overflowX === 'auto' || style.overflowX === 'scroll') continue;
		const inner = contentBox(el);
		if (!inner || inner.bottom - inner.top > box.height + 1) continue;
		if (inner.right - inner.left > box.width + 1) continue;
		const edge = (side) => parseFloat(style[`border${side}Width`]);
		const left = inner.left - box.left - edge('Left');
		const right = box.right - inner.right - edge('Right');
		const above = inner.top - box.top - edge('Top');
		const below = box.bottom - inner.bottom - edge('Bottom');
		const down = above - below;
		const hasIcon =
			Boolean(el.querySelector('svg, img, canvas')) ||
			['::before', '::after'].some(
				(part) => !['none', 'normal'].includes(getComputedStyle(el, part).content)
			);
		const tight = left < HUGGING_PX && right < HUGGING_PX;
		if (Math.abs(down) > OFF_CENTER_PX) add('off-center', el, `${down.toFixed(1)}px low`);
		if (tight && !hasIcon && Math.abs(left - right) > OFF_CENTER_PX)
			add('off-center', el, `${left.toFixed(1)}px left, ${right.toFixed(1)}px right`);
	}

	for (const link of document.querySelectorAll('a')) {
		const href = link.getAttribute('href');
		if (isVisible(link) && (!href || href === '#')) add('dead-link', link, String(href));
	}

	for (const image of document.images) {
		if (isVisible(image) && image.complete && !image.naturalWidth && image.getAttribute('src'))
			add('broken-picture', image, image.getAttribute('src').slice(0, 100));
	}

	const root = document.documentElement;
	if (root.scrollWidth > root.clientWidth + 1)
		faults.push({
			kind: 'sideways-scroll',
			at: 'page',
			text: '',
			detail: `${root.scrollWidth - root.clientWidth}px too wide`
		});

	const rows = new Set(
		[...document.querySelectorAll('.rt-surface')].flatMap((card) => [
			card.parentElement,
			card.parentElement?.parentElement
		])
	);
	for (const row of rows) {
		if (!row) continue;
		const cards = [...row.children]
			.map((child) =>
				child.matches('.rt-surface') ? child : child.querySelector(':scope > .rt-surface')
			)
			.filter((card) => card && isVisible(card))
			.map((card) => ({ card, box: card.getBoundingClientRect() }));
		for (const { card, box } of cards) {
			const taller = cards.find(
				(other) =>
					other.card !== card &&
					Math.abs(other.box.top - box.top) < 1 &&
					Math.abs(other.box.left - box.left) > 1 &&
					other.box.height - box.height > HEIGHT_SLACK_PX
			);
			const buttonBottom = (from) => {
				const buttons = [...from.querySelectorAll('button, a.rt-button')].filter(isVisible);
				return buttons.length === 1 ? buttons[0].getBoundingClientRect().bottom : null;
			};
			const bottom = buttonBottom(card);
			const lower = cards.find(
				(other) =>
					bottom !== null &&
					Math.abs(other.box.top - box.top) < 1 &&
					Math.abs(other.box.bottom - box.bottom) < 1 &&
					buttonBottom(other.card) - bottom > HEIGHT_SLACK_PX
			);
			if (lower) add('uneven-buttons', card, 'button sits higher than its neighbour');
			if (taller)
				add('uneven-cards', card, `${Math.round(taller.box.height - box.height)}px shorter`);
		}
	}

	for (const field of document.querySelectorAll('input, textarea')) {
		if (['checkbox', 'radio', 'range', 'file', 'hidden', 'color'].includes(field.type)) continue;
		if (!isVisible(field) || field.value || field.placeholder) continue;
		const labelled = [...(field.labels ?? [])].some(
			(label) => isVisible(label) && label.getBoundingClientRect().width > 2
		);
		if (!labelled) add('blank-field', field, field.getAttribute('aria-label') ?? field.id);
	}

	for (const el of document.querySelectorAll('body *')) {
		const style = getComputedStyle(el);
		if (!parseFloat(style.borderTopLeftRadius) || !el.parentElement) continue;
		const outer = getComputedStyle(el.parentElement);
		if (outer.borderTopLeftRadius !== style.borderTopLeftRadius) continue;
		const shape = style.getPropertyValue('corner-top-left-shape');
		if (shape === outer.getPropertyValue('corner-top-left-shape') || !isVisible(el)) continue;
		const box = el.getBoundingClientRect();
		const around = el.parentElement.getBoundingClientRect();
		if (Math.abs(box.left - around.left) > 1 || Math.abs(box.top - around.top) > 1) continue;
		add('mismatched-corners', el, 'corner shape differs from the layer behind it');
	}

	const restingShine = (style, width, height) => {
		const angle = style.backgroundImage.match(/^linear-gradient\(([\d.]+)deg/);
		const [imageWidth, imageHeight = '100%'] = style.backgroundSize.split(' ');
		if (!angle || style.backgroundRepeat !== 'no-repeat') return false;
		if (!imageWidth.endsWith('%') || parseFloat(imageWidth) <= 100 || imageHeight !== '100%')
			return false;
		const stops = style.backgroundImage.split(/,(?![^(]*\))/).slice(1);
		const band = stops
			.filter((stop) => !/rgba\(0, 0, 0, 0\)|transparent|\/ 0\)/.test(stop))
			.flatMap((stop) => [...stop.matchAll(/([\d.]+)%/g)].map((match) => match[1] / 100));
		if (!band.length) return false;
		const full = (width * parseFloat(imageWidth)) / 100;
		const start = ((full - width) * parseFloat(style.backgroundPositionX)) / 100;
		const from = Math.max(0, start);
		const to = Math.min(full, start + width);
		if (from >= to) return false;
		const turn = (angle[1] * Math.PI) / 180;
		const across = Math.sin(turn);
		const down = -Math.cos(turn);
		const length = Math.abs(full * across) + Math.abs(height * down);
		const reach = [from, to].flatMap((x) =>
			[0, height].map((y) => ((x - full / 2) * across + (y - height / 2) * down) / length + 0.5)
		);
		return Math.min(...reach) < Math.max(...band) && Math.max(...reach) > Math.min(...band);
	};
	for (const el of document.querySelectorAll('button, a')) {
		if (el.matches(':hover, :focus-visible') || !isVisible(el)) continue;
		const iconOnly = el.querySelector('svg') && !el.textContent.trim();
		if (iconOnly && getComputedStyle(el).backgroundImage.startsWith('linear-gradient'))
			add('icon-shine', el, 'icon buttons have no shine');
		if (restingShine(getComputedStyle(el), el.offsetWidth, el.offsetHeight))
			add('resting-shine', el, 'the hover shine shows while the button is at rest');
	}

	const broken = document.body.innerText.match(/.{0,30}(\bundefined\b|\bNaN\b|\[object ).{0,30}/g);
	for (const text of broken ?? [])
		faults.push({ kind: 'broken-text', at: 'page', text: text.trim(), detail: '' });

	return faults;
}

export const PLANTED = [
	{
		kind: 'off-center',
		html: '<span style="display:inline-block;height:32px;line-height:20px;padding:0 16px;border-radius:99px;background:black;color:white">Low</span>'
	},
	{
		kind: 'off-center',
		html: '<span style="display:inline-flex;align-items:center;height:24px;padding:0 12px 0 4px;border-radius:99px;background:black;color:white">Side</span>'
	},
	{ kind: 'dead-link', html: '<a href="#">Sources</a>' },
	{ kind: 'broken-picture', html: '<img src="data:image/png;base64,x" width="40" height="40">' },
	{ kind: 'sideways-scroll', html: '<div style="width:300vw;height:10px"></div>' },
	{
		kind: 'uneven-cards',
		html: '<div style="display:flex;align-items:flex-start"><div class="rt-surface" style="width:90px;height:50px"></div><div class="rt-surface" style="width:90px;height:90px"></div></div>'
	},
	{
		kind: 'uneven-buttons',
		html: '<div style="display:flex"><div class="rt-surface" style="width:90px;height:90px"><button>Go</button></div><div class="rt-surface" style="width:90px;height:90px"><p>Two</p><button>Go</button></div></div>'
	},
	{ kind: 'blank-field', html: '<input type="search" aria-label="Search people">' },
	{
		kind: 'mismatched-corners',
		html: '<div style="width:90px;height:90px;border-radius:20px;corner-shape:squircle;background:black"><div style="height:100%;border-radius:inherit;background:gray"></div></div>'
	},
	{
		kind: 'icon-shine',
		html: '<button aria-label="Send" style="width:48px;height:48px;border-radius:50%;background:linear-gradient(115deg,transparent 38%,white 38%) 130% 0/220% 100% no-repeat blue"><svg width="24" height="24"></svg></button>'
	},
	{
		kind: 'resting-shine',
		html: '<button style="width:358px;height:48px;border:0;background:linear-gradient(115deg,transparent 0 38%,white 38% 55%,transparent 55%) 101% 0/220% 100% no-repeat blue">Go</button>'
	},
	{ kind: 'broken-text', html: '<p>Rent undefined a month</p>' }
];

export const CLEAN =
	'<button style="width:358px;height:48px;border:0;background:linear-gradient(115deg,transparent 0 38%,white 38% 55%,transparent 55%) 130% 0/220% 100% no-repeat blue">Go</button><span style="display:inline-flex;align-items:center;height:32px;padding:0 16px;border-radius:99px;background:black;color:white">Fine</span><a href="/map">Map</a>';
