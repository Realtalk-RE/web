<script>
	import Icon from '../Icon/Icon.svelte';
	import Button from '../Button/Button.svelte';
	import { cities } from '../Tag/cities.js';
	/**
	 * RealTalk NewsMenu — canvas N2 "Menu open", the panel under the masthead's Menu section.
	 * A Squircle 40 panel on Lift: a row of six destination tiles (48px Wash squircle, Blue Text
	 * icon, name and note), then four columns split by Line — Properties, Markets (each with its
	 * market's dot from cities.js), Calculators (Squircle 24 tiles on Wash; the current one on
	 * Line), and a prompt with one quiet action.
	 *
	 * tiles: [{ icon, name, note, href }] — optional; leave empty where the masthead's sections
 * row already shows the destinations, and the panel opens on the columns. · properties: [{ label, href }]
	 * markets: [{ code, name, href }] (no code = the "all markets" row, dot on Line)
	 * calculators: [{ id, name, note, href }]
	 */
	let {
		tiles = [],
		properties = [],
		markets = [],
		calculators = [],
		currentCalculator = '',
		prompt = 'Run any calculator on a home you’re watching.',
		actionLabel = 'Add a property',
		flat = false,
		onaction
	} = $props();
</script>

<nav class="rt-news-menu" class:rt-news-menu--flat={flat} aria-label="Menu">
	{#if tiles.length}
		<ul class="rt-news-menu__tiles">
			{#each tiles as tile (tile.name)}
				<li>
					<a class="rt-news-menu__tile" href={tile.href ?? '#'}>
						<span class="rt-news-menu__glyph"><Icon name={tile.icon} stroke={1.75} /></span>
						<span class="rt-news-menu__words"><b>{tile.name}</b><span>{tile.note}</span></span>
					</a>
				</li>
			{/each}
		</ul>
	{/if}

	<div class="rt-news-menu__columns">
		<div class="rt-news-menu__col">
			<h2 class="rt-news-menu__head">Properties</h2>
			<ul class="rt-news-menu__list">
				{#each properties as p (p.label)}
					<li><a class="rt-news-menu__link" href={p.href ?? '#'}>{p.label}</a></li>
				{/each}
			</ul>
		</div>

		<div class="rt-news-menu__col">
			<h2 class="rt-news-menu__head">Markets</h2>
			<ul class="rt-news-menu__list">
				{#each markets as m (m.name)}
					<li>
						<a class="rt-news-menu__link" href={m.href ?? '#'}>
							<span
								class="rt-news-menu__dot"
								style:--rt-news-menu-dot={cities[m.code]?.ink}
								aria-hidden="true"
							></span>{m.name}
						</a>
					</li>
				{/each}
			</ul>
		</div>

		{#if calculators.length}
		<div class="rt-news-menu__col rt-news-menu__col--calcs">
			<h2 class="rt-news-menu__head">Calculators</h2>
			<ul class="rt-news-menu__calcs">
				{#each calculators as c (c.id)}
					<li>
						<a
							class="rt-news-menu__calc"
							href={c.href ?? '#'}
							aria-current={c.id === currentCalculator ? 'true' : undefined}
						>
							<b>{c.name}</b><span>{c.note}</span>
						</a>
					</li>
				{/each}
			</ul>
		</div>
		{/if}

		<div class="rt-news-menu__col rt-news-menu__col--prompt">
			<p>{prompt}</p>
			<Button variant="tertiary" size="compact" onclick={onaction}>
				<Icon name="plus" size={16} />{actionLabel}
			</Button>
		</div>
	</div>
</nav>

<style>
	.rt-news-menu {
		container-type: inline-size;
		overflow: hidden;
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
		color: var(--rt-ink);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
	}

	.rt-news-menu--flat {
		overflow: visible;
		background: none;
		border-radius: 0;
		box-shadow: none;
	}

	.rt-news-menu :where(ul) {
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.rt-news-menu a {
		color: var(--rt-ink);
		text-decoration: none;
	}

	.rt-news-menu a:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-news-menu__tiles {
		display: grid;
		grid-template-columns: repeat(6, minmax(0, 1fr));
		gap: 1rem;
		padding: 1.5rem 1.5rem var(--rt-space-5);
		border-bottom: 1px solid var(--rt-line);
	}

	.rt-news-menu__tile {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}

	/* Tile radius = panel radius − its 24px inset. */
	.rt-news-menu__glyph {
		flex: none;
		width: 3rem;
		height: 3rem;
		border-radius: calc(var(--rt-radius-squircle-40) - 1.5rem);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		color: var(--rt-blue-text);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.rt-news-menu__words {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.rt-news-menu b {
		font-weight: 600;
	}

	.rt-news-menu__words span,
	.rt-news-menu__calc span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}

	.rt-news-menu__columns {
		display: grid;
		grid-template-columns: 14rem 15rem minmax(0, 1fr) 15rem;
	}

	.rt-news-menu__col {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
		padding: 2rem 2rem var(--rt-space-6);
	}

	.rt-news-menu__col + .rt-news-menu__col {
		border-left: 1px solid var(--rt-line);
	}

	.rt-news-menu__head {
		margin: 0;
		padding-bottom: 0.5rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-blue-text);
	}

	.rt-news-menu__list {
		display: flex;
		flex-direction: column;
		gap: 0.125rem;
	}

	.rt-news-menu__link {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		height: 2.5rem;
		/* The hover tint needs room: the row reaches 12px past the text on each side (the
		   negative margin keeps the text on the column's edge) with Squircle 24 corners. */
		margin: 0 -0.75rem;
		padding: 0 0.75rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		font-weight: 600;
	}

	.rt-news-menu__dot {
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		background: var(--rt-news-menu-dot, var(--rt-line));
	}

	.rt-news-menu__col--calcs {
		gap: 0.75rem;
	}

	.rt-news-menu__col--calcs .rt-news-menu__head {
		padding-bottom: 0;
	}

	/* Four across in the canvas's full panel; fewer as the column narrows. */
	.rt-news-menu__calcs {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(8.5rem, 1fr));
		gap: 0.5rem;
	}

	.rt-news-menu__calc {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		height: 100%;
		box-sizing: border-box;
		padding: var(--rt-space-4) 1rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}

	.rt-news-menu__calc:hover,
	.rt-news-menu__calc[aria-current='true'] {
		background: var(--rt-line);
	}

	.rt-news-menu__col--prompt {
		align-items: center;
		justify-content: center;
		gap: 1rem;
		text-align: center;
	}

	.rt-news-menu__col--prompt p {
		margin: 0;
	}

	/* Too narrow for the four columns (a tablet, or the phone sheet): the panel reflows
	   to its own width. Tiles go three-up, Properties and Markets share a row, and Calculators
	   and the prompt each take a full row under them. */
	@container (max-width: 56rem) {
		.rt-news-menu__tiles {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}

		.rt-news-menu__columns {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.rt-news-menu__col--calcs,
		.rt-news-menu__col--prompt {
			grid-column: 1 / -1;
			border-left: 0;
			border-top: 1px solid var(--rt-line);
		}

		.rt-news-menu__col.rt-news-menu__col--calcs,
		.rt-news-menu__col.rt-news-menu__col--prompt {
			border-left: 0;
		}

		.rt-news-menu__col--prompt {
			flex-direction: row;
			justify-content: space-between;
			text-align: left;
		}
	}

	/* Phone width: everything in one column, tiles two-up. */
	@container (max-width: 34rem) {
		.rt-news-menu__tiles {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.25rem;
			padding: 0.75rem 1rem;
		}

		.rt-news-menu__tile {
			padding: 0.5rem 0;
		}

		.rt-news-menu__glyph {
			width: 2.5rem;
			height: 2.5rem;
		}

		.rt-news-menu__columns {
			grid-template-columns: minmax(0, 1fr);
		}

		.rt-news-menu__col {
			padding: 1rem;
		}

		.rt-news-menu__col + .rt-news-menu__col {
			border-left: 0;
			border-top: 1px solid var(--rt-line);
		}

		.rt-news-menu__calcs {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.rt-news-menu__col--prompt {
			flex-direction: column;
			align-items: flex-start;
		}
	}
</style>
