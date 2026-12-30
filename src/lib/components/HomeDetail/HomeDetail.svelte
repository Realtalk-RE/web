<script>
	import Button from '../Button/Button.svelte';
	import Icon from '../Icon/Icon.svelte';
	import ImmersiveMap from '../ImmersiveMap/ImmersiveMap.svelte';
	import Sheet from '../Sheet/Sheet.svelte';
	import Skeleton from '../Skeleton/Skeleton.svelte';

	const SMALL_PHOTOS = 4;
	const STACKED_PHOTOS = 2;
	const MAP_ZOOM = 15;

	let {
		photos = [],
		location,
		status = 'For sale',
		title = '',
		place = '',
		price,
		originalPrice,
		figures = [],
		facts = [],
		note = '',
		saved = false,
		onsave,
		actions,
		children,
		loading = false
	} = $props();

	let viewerOpen = $state(false);

	const fmt = (n) => (typeof n === 'number' ? `$${n.toLocaleString('en-US')}` : n);
	const small = $derived.by(() => {
		const rest = photos.slice(1);
		return rest.length >= SMALL_PHOTOS ? rest.slice(0, SMALL_PHOTOS) : rest.slice(0, STACKED_PHOTOS);
	});
	const layout = $derived(
		loading || small.length === SMALL_PHOTOS ? 'grid' : small.length ? 'stack' : 'single'
	);
	const shownFigures = $derived(
		loading ? ['beds', 'baths', 'sq ft'].map((label) => ({ label })) : figures
	);
	const shownFacts = $derived(loading ? Array.from({ length: 4 }, (_, i) => ({ id: i })) : facts);
</script>

<article class="rt-home-detail">
	<div class="rt-home-detail__gallery rt-home-detail__gallery--{layout}">
		{#if loading}
			{#each { length: SMALL_PHOTOS + 1 }, i (i)}
				<span class="rt-home-detail__photo"><Skeleton kind="block" /></span>
			{/each}
		{:else if photos.length}
			{#each [photos[0], ...small] as src, index (index)}
				<button
					type="button"
					class="rt-home-detail__photo"
					aria-label="Open photo {index + 1} of {photos.length}"
					onclick={() => (viewerOpen = true)}
				>
					<img {src} alt={index === 0 ? `Photo of ${title}` : ''} referrerpolicy="no-referrer" />
				</button>
			{/each}
		{:else if location}
			<div class="rt-home-detail__photo">
				<ImmersiveMap
					camera={{ ...location, zoom: MAP_ZOOM, bearing: 0, pitch: 0 }}
					markers={[{ id: 'home', ...location }]}
					globe={false}
					terrain={false}
					interactive={false}
					label="Map of {title}"
				>
					{#snippet marker()}
						<span class="rt-home-detail__pin"><Icon name="home" size={20} weight="fill" /></span>
					{/snippet}
				</ImmersiveMap>
			</div>
		{:else}
			<span class="rt-home-detail__photo rt-home-detail__photo--empty"><Icon name="home" size={48} /></span>
		{/if}
		{#if photos.length > 1}
			<span class="rt-home-detail__see-all">
				<Button variant="outline" onclick={() => (viewerOpen = true)}>See all {photos.length} photos</Button>
			</span>
		{/if}
		{#if onsave && !loading}
			<span class="rt-home-detail__save" class:rt-home-detail__save--on={saved}>
				<Button
					variant="icon"
					aria-pressed={saved}
					aria-label={saved ? 'Remove from your wishlist' : 'Save to your wishlist'}
					onclick={() => onsave(!saved)}
				>
					<span class="rt-home-detail__heart"><Icon name="heart" size={20} weight={saved ? 'fill' : 'regular'} /></span>
				</Button>
			</span>
		{/if}
	</div>

	<div class="rt-home-detail__columns">
		<div class="rt-home-detail__main">
			<header class="rt-home-detail__head">
				<div class="rt-home-detail__what">
					<p class="rt-home-detail__status">{status}</p>
					<p class="rt-home-detail__price">
						{#if loading}<Skeleton width="10rem" />{:else}{fmt(price)}{/if}
						{#if originalPrice}<s>{fmt(originalPrice)}</s>{/if}
					</p>
					<h1 class="rt-home-detail__title">
						{#if loading}<Skeleton width="16rem" />{:else}{[title, place].filter(Boolean).join(' · ')}{/if}
					</h1>
				</div>
				{#if shownFigures.length}
					<dl class="rt-home-detail__figures">
						{#each shownFigures as figure (figure.label)}
							<div>
								<dd>{#if loading}<Skeleton width="2.5rem" />{:else}{figure.value}{/if}</dd>
								<dt>{figure.label}</dt>
							</div>
						{/each}
					</dl>
				{/if}
			</header>

			{#if shownFacts.length}
				<ul class="rt-home-detail__facts">
					{#each shownFacts as fact (fact.id)}
						<li>
							{#if loading}
								<Skeleton width="7rem" />
							{:else}
								<Icon name={fact.icon} size={24} />{fact.label}
							{/if}
						</li>
					{/each}
				</ul>
			{/if}
			{#if note}<p class="rt-home-detail__note">{note}</p>{/if}
		</div>

		{#if actions}
			<aside class="rt-home-detail__actions" aria-label="Next steps">{@render actions()}</aside>
		{/if}

		{#if children}<div class="rt-home-detail__more">{@render children()}</div>{/if}
	</div>
</article>

<Sheet bind:open={viewerOpen} label="Photos of {title}" closeLabel="Close" placement="center" tall>
	{#if viewerOpen}
		<div class="rt-home-detail__viewer">
			{#each photos as src, index (index)}
				<img {src} alt="Photo {index + 1} of {title}" loading="lazy" referrerpolicy="no-referrer" />
			{/each}
		</div>
	{/if}
</Sheet>

<style>
	.rt-home-detail {
		width: 100%;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}

	.rt-home-detail__gallery {
		position: relative;
		display: grid;
		gap: var(--rt-space-2);
	}
	.rt-home-detail__photo {
		position: relative;
		display: block;
		box-sizing: border-box;
		width: 100%;
		min-height: 0;
		aspect-ratio: 4 / 3;
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		overflow: hidden;
	}
	button.rt-home-detail__photo {
		cursor: pointer;
	}
	.rt-home-detail__photo:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}
	.rt-home-detail__photo ~ .rt-home-detail__photo {
		display: none;
	}
	.rt-home-detail__photo img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.rt-home-detail__photo--empty {
		display: grid;
		place-items: center;
		color: var(--rt-ink-2);
	}
	.rt-home-detail__pin {
		display: grid;
		place-items: center;
		width: 2.5rem;
		height: 2.5rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-cta);
		color: var(--rt-on-cta);
	}
	.rt-home-detail__see-all {
		position: absolute;
		right: var(--rt-space-4);
		bottom: var(--rt-space-4);
	}
	.rt-home-detail__save {
		position: absolute;
		top: var(--rt-space-4);
		right: var(--rt-space-4);
	}
	.rt-home-detail__heart {
		display: flex;
	}
	.rt-home-detail__save--on .rt-home-detail__heart {
		color: var(--rt-error);
	}

	.rt-home-detail__columns {
		display: grid;
		gap: var(--rt-space-5);
		padding-top: var(--rt-space-5);
	}
	.rt-home-detail__main,
	.rt-home-detail__more {
		min-width: 0;
	}
	.rt-home-detail__head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: var(--rt-space-4) var(--rt-space-6);
	}
	.rt-home-detail__what {
		min-width: 0;
	}
	.rt-home-detail__status,
	.rt-home-detail__note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-home-detail__price {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 var(--rt-space-3);
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: 600;
		letter-spacing: var(--rt-display-tracking);
	}
	.rt-home-detail__price s {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 400;
		letter-spacing: var(--rt-body-tracking);
		color: var(--rt-ink-2);
	}
	.rt-home-detail__title {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 400;
		letter-spacing: var(--rt-body-tracking);
	}
	.rt-home-detail__figures {
		display: flex;
		gap: var(--rt-space-6);
		margin: 0;
	}
	.rt-home-detail__figures div {
		display: flex;
		flex-direction: column;
	}
	.rt-home-detail__figures dd {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: 600;
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-home-detail__figures dt {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}

	.rt-home-detail__facts {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 13rem), 1fr));
		gap: var(--rt-space-2);
		margin: var(--rt-space-5) 0 0;
		padding: 0;
		list-style: none;
	}
	.rt-home-detail__facts li {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-well);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.rt-home-detail__note {
		margin-top: var(--rt-space-4);
	}

	.rt-home-detail__actions {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		align-self: start;
		box-sizing: border-box;
		padding: var(--rt-space-4);
		border: 1px solid var(--rt-line);
		border-radius: var(--rt-radius-card);
		corner-shape: var(--rt-corner-shape);
	}

	.rt-home-detail__viewer {
		display: grid;
		gap: var(--rt-space-2);
	}
	.rt-home-detail__viewer img {
		display: block;
		width: 100%;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}

	@media (min-width: 768px) {
		.rt-home-detail__gallery {
			aspect-ratio: 5 / 2;
		}
		.rt-home-detail__gallery .rt-home-detail__photo {
			display: block;
			height: 100%;
			aspect-ratio: auto;
		}
		.rt-home-detail__gallery .rt-home-detail__photo--empty {
			display: grid;
		}
		.rt-home-detail__gallery--grid {
			grid-template-columns: 2fr 1fr 1fr;
			grid-template-rows: repeat(2, minmax(0, 1fr));
		}
		.rt-home-detail__gallery--stack {
			grid-template-columns: 2fr 1fr;
			grid-auto-rows: minmax(0, 1fr);
		}
		.rt-home-detail__gallery--grid .rt-home-detail__photo:first-child,
		.rt-home-detail__gallery--stack .rt-home-detail__photo:first-child {
			grid-row: 1 / -1;
		}
		.rt-home-detail__gallery--stack:has(.rt-home-detail__photo:nth-child(3)) {
			grid-template-rows: repeat(2, minmax(0, 1fr));
		}
	}
	@media (min-width: 1000px) {
		.rt-home-detail__columns {
			grid-template-columns: minmax(0, 1fr) 20rem;
			gap: var(--rt-space-6);
		}
		.rt-home-detail__more {
			grid-column: 1;
		}
		.rt-home-detail__actions {
			grid-column: 2;
			grid-row: 1 / span 2;
		}
		.rt-home-detail__columns:not(:has(.rt-home-detail__actions)) {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
