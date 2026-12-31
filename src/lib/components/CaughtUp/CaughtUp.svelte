<script>
	let {
		title = 'You’re all caught up',
		note = 'Nice work. New posts will show up at the top.'
	} = $props();

	const CENTER = { x: 200, y: 166 };
	const RING = 66;
	const WREATH = 90;
	const LEAVES = 9;
	const FIRST_LEAF_DEG = 28;
	const LAST_LEAF_DEG = 168;
	const SLOPE = 0.5;

	const TOWERS = [
		{ x: 200, y: 92, w: 22, h: 58, floors: 4 },
		{ x: 104, y: 134, w: 19, h: 56, floors: 4 },
		{ x: 296, y: 134, w: 19, h: 56, floors: 4 },
		{ x: 148, y: 98, w: 16, h: 26, floors: 2 },
		{ x: 252, y: 98, w: 16, h: 26, floors: 2 },
		{ x: 32, y: 204, w: 20, h: 62, floors: 4 },
		{ x: 368, y: 204, w: 20, h: 62, floors: 4 },
		{ x: 58, y: 198, w: 16, h: 48, floors: 3 },
		{ x: 342, y: 198, w: 16, h: 48, floors: 3 },
		{ x: 80, y: 228, w: 18, h: 16, floors: 1 },
		{ x: 320, y: 228, w: 18, h: 16, floors: 1 },
		{ x: 124, y: 258, w: 18, h: 14, floors: 1 },
		{ x: 276, y: 258, w: 18, h: 14, floors: 1 },
		{ x: 166, y: 282, w: 16, h: 12, floors: 1 },
		{ x: 234, y: 282, w: 16, h: 12, floors: 1 }
	];
	const TREES = [
		[100, 244],
		[300, 244],
		[146, 272],
		[254, 272],
		[194, 284],
		[207, 286]
	];

	const points = (...pairs) => pairs.map((pair) => pair.join(',')).join(' ');

	function tower({ x, y, w, h, floors }) {
		const rise = w * SLOPE;
		const roof = y - h;
		const floor = h / (floors + 0.5);
		const pane = (side, row, column) => {
			const from = w * (0.18 + column * 0.42);
			const to = from + w * 0.24;
			const top = roof + rise + floor * (row + 0.35);
			const high = floor * 0.5;
			return points(
				[x + side * from, top - from * SLOPE],
				[x + side * to, top - to * SLOPE],
				[x + side * to, top - to * SLOPE + high],
				[x + side * from, top - from * SLOPE + high]
			);
		};
		return {
			top: points([x, roof - rise], [x + w, roof], [x, roof + rise], [x - w, roof]),
			left: points([x - w, roof], [x, roof + rise], [x, y + rise], [x - w, y]),
			right: points([x + w, roof], [x, roof + rise], [x, y + rise], [x + w, y]),
			panes: [-1, 1].flatMap((side) =>
				Array.from({ length: floors * 2 }, (_, n) => pane(side, Math.floor(n / 2), n % 2))
			)
		};
	}

	const towers = TOWERS.map(tower);

	const leaves = [-1, 1].flatMap((side) =>
		Array.from({ length: LEAVES }, (_, n) => {
			const share = n / (LEAVES - 1);
			const degrees = FIRST_LEAF_DEG + share * (LAST_LEAF_DEG - FIRST_LEAF_DEG);
			const angle = (degrees * Math.PI) / 180;
			const out = n % 2 ? 7 : -5;
			return {
				x: CENTER.x + side * Math.sin(angle) * (WREATH + out),
				y: CENTER.y - Math.cos(angle) * (WREATH + out),
				turn: side * (degrees - 90 + (n % 2 ? 38 : -22)),
				size: 1.15 - 0.3 * Math.abs(share - 0.45)
			};
		})
	);
</script>

<section class="rt-caught-up" aria-label={title}>
	<svg class="rt-caught-up__art" viewBox="0 0 400 300" aria-hidden="true">
		<g class="rt-caught-up__town">
			{#each towers as shape, n (n)}
				<polygon class="rt-caught-up__top" points={shape.top} />
				<polygon class="rt-caught-up__left" points={shape.left} />
				<polygon class="rt-caught-up__right" points={shape.right} />
				{#each shape.panes as pane, at (at)}
					<polygon class="rt-caught-up__top" points={pane} />
				{/each}
			{/each}
			{#each TREES as [x, y] (x)}
				<rect class="rt-caught-up__right" x={x - 1} {y} width="2" height="9" />
				<circle class="rt-caught-up__left" cx={x} cy={y} r="6" />
			{/each}
		</g>
		<circle class="rt-caught-up__clear" cx={CENTER.x} cy={CENTER.y} r={WREATH + 8} />
		{#each leaves as leaf, n (n)}
			<path
				class="rt-caught-up__leaf"
				d="M0,-14 C8,-7 8,6 0,13 C-8,6 -8,-7 0,-14 Z"
				transform="translate({leaf.x} {leaf.y}) rotate({leaf.turn}) scale({leaf.size})"
			/>
		{/each}
		<circle class="rt-caught-up__ring" cx={CENTER.x} cy={CENTER.y} r={RING} />
		<path class="rt-caught-up__check" d="M172,168 l19,19 l38,-39" />
	</svg>
	<h3 class="rt-caught-up__title">{title}</h3>
	<p class="rt-caught-up__note">{note}</p>
</section>

<style>
	.rt-caught-up {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		min-height: var(--rt-caught-up-height, 32rem);
		padding: var(--rt-space-6) var(--rt-space-4) var(--rt-caught-up-clear, var(--rt-space-6));
		font-family: var(--rt-font-family);
		text-align: center;
		color: var(--rt-ink);
	}
	.rt-caught-up__art {
		width: 100%;
		max-width: 18rem;
		height: auto;
		margin-bottom: var(--rt-space-4);
	}
	.rt-caught-up__town {
		opacity: 0.8;
	}
	.rt-caught-up__top {
		fill: var(--rt-paper);
	}
	.rt-caught-up__left {
		fill: color-mix(in srgb, var(--rt-line) 55%, var(--rt-paper));
	}
	.rt-caught-up__right {
		fill: var(--rt-line);
	}
	.rt-caught-up__clear {
		fill: var(--rt-paper);
	}
	.rt-caught-up__leaf {
		fill: var(--rt-blue);
	}
	.rt-caught-up__ring,
	.rt-caught-up__check {
		fill: none;
		stroke: var(--rt-blue);
		stroke-width: 6;
	}
	.rt-caught-up__check {
		stroke-width: 9;
	}
	.rt-caught-up__title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: var(--rt-title-weight);
	}
	.rt-caught-up__note {
		margin: var(--rt-space-2) 0 0;
		max-width: 18rem;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
		text-wrap: balance;
	}
</style>
