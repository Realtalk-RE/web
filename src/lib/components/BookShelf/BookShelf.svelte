<script>
	import Book from '../Book/Book.svelte';
	import BookReader from './BookReader.svelte';

	let {
		books = [],
		start = books[0]?.id,
		label = 'Bookshelf',
		pagesFor = async () => [],
		details
	} = $props();

	const FIRST_GAP = 0.57;
	const STEP = 0.235;
	const DRAG_STEP = 0.36;
	const CLICK_SLOP = 6;
	const FLING_MS = 160;
	const GLIDE_RATE = 9;
	const END_PULL = 0.3;
	const LEAN = 9;

	const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
	const startIndex = Math.max(
		0,
		books.findIndex((book) => book.id === start)
	);

	let position = $state(startIndex);
	let target = $state(startIndex);
	let dragging = $state(false);
	let reading = $state(false);
	let pages = $state([]);
	let lean = $state({ x: 0, y: 0 });
	let bookHeight = $state(0);
	let titles = $state();
	let titlesWidth = $state(0);
	let centers = $state([]);
	let root = $state();
	let stage = $state();

	let frame = 0;
	let press = null;

	const last = $derived(books.length - 1);
	const active = $derived(clamp(Math.round(position), 0, last));
	const open = $derived(books[active]);

	const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

	function glide(next) {
		target = clamp(next, 0, last);
		cancelAnimationFrame(frame);
		if (calm()) {
			position = target;
			return;
		}
		let before = performance.now();
		const tick = (now) => {
			const seconds = Math.min(0.05, Math.max(0, now - before) / 1000);
			before = now;
			position += (target - position) * (1 - Math.exp(-GLIDE_RATE * seconds));
			if (Math.abs(target - position) < 0.001) position = target;
			else frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
	}

	$effect(() => () => cancelAnimationFrame(frame));

	$effect(() => {
		active;
		titlesWidth;
		if (!titles) return;
		const measure = () =>
			(centers = [...titles.children].map((title) => title.offsetLeft + title.offsetWidth / 2));
		measure();
		document.fonts?.ready.then(measure);
	});

	const titleShift = $derived.by(() => {
		if (!centers.length) return 0;
		const low = clamp(Math.floor(position), 0, last);
		const high = Math.min(low + 1, last);
		const between = clamp(position - low, 0, 1);
		return -(centers[low] + (centers[high] - centers[low]) * between);
	});

	function place(book, index) {
		const offset = index - position;
		const side = Math.sign(offset);
		const turned = Math.min(Math.abs(offset), 1);
		const beyond = Math.max(Math.abs(offset) - 1, 0);
		const size = book.scale ?? 1;
		const cover = size * (book.ratio ?? 2 / 3);
		const depth = size * 0.17;
		return {
			x: side * (turned * FIRST_GAP + beyond * STEP),
			z: (1 - turned) * (0.1 - depth / 2) - (turned * cover) / 2,
			angle: turned * 90,
			turned,
			size,
			cover,
			shadow: cover + (depth - cover) * turned
		};
	}

	const placed = $derived(books.map(place));

	function down(event) {
		if (event.button) return;
		const hit = event.target.closest?.('[data-book]');
		press = {
			x: event.clientX,
			from: position,
			index: hit ? Number(hit.dataset.book) : null,
			moved: false,
			at: event.timeStamp,
			speed: 0,
			lastX: event.clientX
		};
	}

	function move(event) {
		if (!press) {
			if (event.pointerType !== 'mouse' || calm()) return;
			const box = event.currentTarget.getBoundingClientRect();
			lean = {
				x: ((event.clientX - box.left) / box.width - 0.5) * 2,
				y: ((event.clientY - box.top) / box.height - 0.5) * 2
			};
			return;
		}
		const travel = event.clientX - press.x;
		if (!press.moved) {
			if (Math.abs(travel) < CLICK_SLOP) return;
			press.moved = true;
			dragging = true;
			cancelAnimationFrame(frame);
			event.currentTarget.setPointerCapture(event.pointerId);
		}
		const elapsed = Math.max(1, event.timeStamp - press.at);
		press.speed = press.speed * 0.6 + ((event.clientX - press.lastX) / elapsed) * 0.4;
		press.at = event.timeStamp;
		press.lastX = event.clientX;
		const wanted = press.from - travel / (bookHeight * DRAG_STEP);
		const inside = clamp(wanted, 0, last);
		position = inside + (wanted - inside) * END_PULL;
	}

	function up(event) {
		if (!press) return;
		const { moved, index, speed, at } = press;
		press = null;
		dragging = false;
		if (moved) {
			const fling = event.timeStamp - at < 80 ? speed * FLING_MS : 0;
			glide(Math.round(position - fling / (bookHeight * DRAG_STEP)));
		} else if (index !== null) {
			pick(index);
		}
	}

	function cancel() {
		if (!press) return;
		press = null;
		dragging = false;
		glide(Math.round(position));
	}

	function pick(index) {
		if (index === active && target === index) look();
		else glide(index);
	}

	async function look() {
		const book = open;
		pages = [];
		reading = true;
		stage?.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' });
		const loaded = await pagesFor(book);
		if (reading && open === book) pages = loaded;
	}

	function close() {
		reading = false;
		root?.focus({ preventScroll: true });
	}

	function key(event) {
		if (reading) return;
		const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
		if (!by) return;
		event.preventDefault();
		glide(Math.round(target) + by);
	}

	let wheelTotal = 0;
	function sideways(node) {
		const wheel = (event) => {
			if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
			event.preventDefault();
			wheelTotal += event.deltaX;
			const by = Math.trunc(wheelTotal / 60);
			if (!by) return;
			wheelTotal -= by * 60;
			glide(Math.round(target) + by);
		};
		node.addEventListener('wheel', wheel, { passive: false });
		return () => node.removeEventListener('wheel', wheel);
	}
</script>

<div
	class="rt-book-shelf"
	role="group"
	aria-label={label}
	tabindex="-1"
	bind:this={root}
	onkeydown={key}
>
	<div class="rt-book-shelf__titles" bind:clientWidth={titlesWidth}>
		<div
			class="rt-book-shelf__strip"
			class:rt-book-shelf__strip--ready={centers.length}
			style:transform="translateX({titleShift}px)"
			bind:this={titles}
		>
			{#each books as book, index (book.id)}
				<button
					type="button"
					class="rt-book-shelf__title"
					aria-pressed={index === active}
					onclick={() => glide(index)}>{book.name}</button
				>
			{/each}
		</div>
	</div>

	<div class="rt-book-shelf__stage" bind:this={stage}>
		<div
			class="rt-book-shelf__room"
			class:rt-book-shelf__room--dragging={dragging}
			class:rt-book-shelf__room--away={reading}
			aria-hidden="true"
			onpointerdown={down}
			onpointermove={move}
			onpointerup={up}
			onpointercancel={cancel}
			onpointerleave={() => (lean = { x: 0, y: 0 })}
			{@attach sideways}
		>
			<div class="rt-book-shelf__ruler" bind:clientHeight={bookHeight}></div>
			{#each books as book, index (book.id)}
				{@const spot = placed[index]}
				<span
					class="rt-book-shelf__shadow"
					style:--x={spot.x}
					style:--w={spot.shadow}
					style:--front={1 - spot.turned}
				></span>
			{/each}
			<div class="rt-book-shelf__space">
				{#each books as book, index (book.id)}
					{@const spot = placed[index]}
					<div
						class="rt-book-shelf__book"
						class:rt-book-shelf__book--front={index === active}
						data-book={index}
						style:--x={spot.x}
						style:--z={spot.z}
						style:--angle="{spot.angle}deg"
						style:--cover={spot.cover}
						style:--size={spot.size}
						style:--rt-book-shade={spot.turned * 0.4}
						style:--rt-book-lean={index === active ? `${-lean.y * LEAN}deg` : null}
						style:--rt-book-turn={index === active ? `${lean.x * LEAN}deg` : null}
					>
						<Book
							title={book.name}
							spineTitle={book.spineTitle}
							author={book.author}
							cover={book.cover}
							ratio={book.ratio}
							spine={book.spine}
							ink={book.ink}
							height="calc(var(--rt-book-shelf-h) * {spot.size})"
						/>
					</div>
				{/each}
			</div>
		</div>
		{#if reading}
			<BookReader book={open} {pages} onclose={close} />
		{/if}
	</div>

	{#if details}
		<div class="rt-book-shelf__details">
			{#each books as book, index (book.id)}
				<div class="rt-book-shelf__detail" class:rt-book-shelf__detail--open={index === active}>
					{@render details(book, look)}
				</div>
			{/each}
		</div>
	{/if}
</div>

<style>
	.rt-book-shelf {
		--rt-book-shelf-h: min(18rem, 72cqw);
		--rt-book-depth: 0.17;
		--rt-book-spine-author: none;
		container-type: inline-size;
		outline: none;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.rt-book-shelf__titles {
		overflow: hidden;
		mask-image: linear-gradient(to right, transparent, black 18%, black 82%, transparent);
	}
	.rt-book-shelf__strip {
		position: relative;
		left: 50%;
		display: flex;
		gap: var(--rt-space-6);
		width: max-content;
		padding: var(--rt-space-1) 0;
		opacity: 0;
	}
	.rt-book-shelf__strip--ready {
		opacity: 1;
	}
	.rt-book-shelf__title {
		margin: 0;
		padding: 0;
		border: 0;
		background: none;
		font-family: inherit;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-weight-medium);
		letter-spacing: var(--rt-display-tracking);
		font-style: italic;
		white-space: nowrap;
		color: var(--rt-ink-2);
		cursor: pointer;
	}
	.rt-book-shelf__title[aria-pressed='true'],
	.rt-book-shelf__title:hover {
		color: var(--rt-ink);
	}
	.rt-book-shelf__title[aria-pressed='true'] {
		font-style: normal;
	}
	.rt-book-shelf__stage {
		position: relative;
		height: calc(var(--rt-book-shelf-h) * 1.3);
		margin-block: var(--rt-space-2) var(--rt-space-4);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		overflow: hidden;
	}
	.rt-book-shelf__room {
		position: absolute;
		inset: 0;
		cursor: grab;
		touch-action: pan-y;
		user-select: none;
		transition: opacity var(--rt-motion-slow) var(--rt-motion-ease-out);
	}
	.rt-book-shelf__room--dragging {
		cursor: grabbing;
	}
	.rt-book-shelf__room--away {
		opacity: 0;
		pointer-events: none;
	}
	.rt-book-shelf__ruler {
		position: absolute;
		visibility: hidden;
		height: var(--rt-book-shelf-h);
	}
	.rt-book-shelf__space {
		position: absolute;
		inset: 0;
		perspective: calc(var(--rt-book-shelf-h) * 3.4);
		perspective-origin: 50% 46%;
		transform-style: preserve-3d;
	}
	.rt-book-shelf__book {
		position: absolute;
		bottom: calc(var(--rt-book-shelf-h) * 0.22);
		left: 50%;
		width: calc(var(--rt-book-shelf-h) * var(--cover));
		height: calc(var(--rt-book-shelf-h) * var(--size));
		margin-left: calc(var(--rt-book-shelf-h) * var(--cover) / -2);
		transform-style: preserve-3d;
		transform: translate3d(
				calc(var(--rt-book-shelf-h) * var(--x)),
				0,
				calc(var(--rt-book-shelf-h) * var(--z))
			)
			rotateY(var(--angle));
	}
	.rt-book-shelf__shadow {
		position: absolute;
		bottom: calc(var(--rt-book-shelf-h) * (0.1 - 0.03 * var(--front)));
		left: calc(50% + var(--rt-book-shelf-h) * (var(--x) + 0.06));
		width: calc(var(--rt-book-shelf-h) * var(--w) * 1.05);
		height: calc(var(--rt-book-shelf-h) * 0.13);
		translate: -50% 0;
		background: black;
		opacity: 0.26;
		filter: blur(0.375rem);
		transform: skewX(24deg);
	}
	.rt-book-shelf__details {
		display: grid;
	}
	.rt-book-shelf__detail {
		grid-area: 1 / 1;
		visibility: hidden;
		opacity: 0;
		transition: opacity var(--rt-motion) var(--rt-motion-ease-out);
	}
	.rt-book-shelf__detail--open {
		visibility: visible;
		opacity: 1;
	}
	@media (hover: hover) and (prefers-reduced-motion: no-preference) {
		.rt-book-shelf__room:not(.rt-book-shelf__room--dragging)
			.rt-book-shelf__book:not(.rt-book-shelf__book--front):hover {
			--rt-book-pull: -2.5rem;
			--rt-book-turn: -12deg;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.rt-book-shelf__room {
			transition: none;
		}
	}
	@media (min-width: 768px) {
		.rt-book-shelf {
			--rt-book-shelf-h: min(29rem, 44cqw);
			--rt-book-spine-author: inline;
			--rt-book-spine-size: var(--rt-title-size);
		}
		.rt-book-shelf__title {
			font-size: var(--rt-h1-size);
			line-height: var(--rt-h1-line);
		}
		.rt-book-shelf__strip {
			gap: var(--rt-space-7);
		}
	}
</style>
