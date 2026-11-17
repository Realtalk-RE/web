<script>
	/**
	 * Living style guide for the phase-1 RealTalk design system — proves the
	 * systems/design components render correctly inside the real app.
	 */
	import Button from '#lib/components/Button/Button.svelte';
	import ConfirmDialog from '#lib/components/ConfirmDialog/ConfirmDialog.svelte';
	import { fireworks, moneyRain } from '#lib/components/Confetti/Confetti.svelte';
	import Tag from '#lib/components/Tag/Tag.svelte';
	import Avatar from '#lib/components/Avatar/Avatar.svelte';
	import AvatarGroup from '#lib/components/Avatar/AvatarGroup.svelte';
	import RadioCard from '#lib/components/RadioCard/RadioCard.svelte';
	import SearchMap from '#lib/components/SearchMap/SearchMap.svelte';
	import ImmersiveMap from '#lib/components/ImmersiveMap/ImmersiveMap.svelte';
	import MapPin from '#lib/components/ImmersiveMap/MapPin.svelte';
	import { blockGrid } from '#lib/components/ImmersiveMap/overlays.js';
	import FilterSheet from '#lib/components/FilterSheet/FilterSheet.svelte';
	import ListingDetail from '#lib/components/ListingDetail/ListingDetail.svelte';
	import Logo from '#lib/components/Logo/Logo.svelte';
	import InputsBoard from './boards/Inputs.svelte';
	import DataBoard from './boards/Data.svelte';
	import PatternsBoard from './boards/Patterns.svelte';
	import FeedBoard from './boards/Feed.svelte';
	import MapDesktopBoard from './boards/MapDesktop.svelte';
	import ProfileBoard from './boards/Profile.svelte';
	import VideoBoard from './boards/Video.svelte';
	import TrustBoard from './boards/Trust.svelte';
	import LandlordBoard from './boards/Landlord.svelte';
	import SettingsBoard from './boards/Settings.svelte';
	import PremiumBoard from './boards/Premium.svelte';
	import NewsKitBoard from './boards/NewsKit.svelte';
	import NewsBoard from './boards/News.svelte';
	import ArticleBoard from './boards/Article.svelte';
	import ArticleThreadBoard from './boards/ArticleThread.svelte';
	import CalculatorBoard from './boards/Calculator.svelte';
	import ForumsBoard from './boards/Forums.svelte';
	import ComposerBoard from './boards/Composer.svelte';
	import AppBoard from './boards/App.svelte';
	import LiveBoard from './boards/Live.svelte';
	import PhoneArticlesBoard from './boards/PhoneArticles.svelte';
	import PortfolioHoldingsBoard from './boards/PortfolioHoldings.svelte';
	import CategoryTabs, { forumCategories } from '#lib/components/CategoryTabs/CategoryTabs.svelte';

	// Canvas demo people (static/design/people) — the faces the design canvas uses.
	const people = Object.fromEntries(
		['dana_flips', 'ravi_fourplex', 'marcus_brrrr', 'tasha_6doors', 'person_5', 'person_6'].map(
			(handle) => [handle, `/design/people/${handle}.svg`]
		)
	);

	// 00 Logo and brand
	const logoTones = [
		{ tone: 'blue', label: 'Primary · white on Blue' },
		{ tone: 'paper', label: 'Blue on paper' },
		{ tone: 'zinc', label: 'White on zinc 800' },
		{ tone: 'ink', label: 'Ink on paper' }
	];

	// 01 Foundations
	const counts = [
		{ n: 1, label: 'accent' },
		{ n: 9, label: 'colors' },
		{ n: 1, label: 'typeface' },
		{ n: 4, label: 'sizes' },
		{ n: 3, label: 'radii' },
		{ n: 2, label: 'shadows' },
		{ n: 6, label: 'rules' }
	];
	const palettes = [
		{
			theme: 'light',
			swatches: [
				{ name: 'Blue', token: 'blue', role: 'Main action, focus' },
				{ name: 'Blue Text', token: 'blue-text', role: 'Blue words, button fill' },
				{ name: 'Up', token: 'up', role: 'Bull, gains' },
				{ name: 'Ink', token: 'ink', role: 'Text, down, bear' },
				{ name: 'Ink 2', token: 'ink-2', role: 'Meta, labels' },
				{ name: 'Line', token: 'line', role: 'Borders' },
				{ name: 'Wash', token: 'wash', role: 'Pills, fills' },
				{ name: 'Paper', token: 'paper', role: 'Ground' },
				{ name: 'Error', token: 'error', role: 'Errors only' }
			]
		},
		{
			theme: 'dark',
			swatches: [
				{ name: 'Blue', token: 'blue' },
				{ name: 'Blue Text', token: 'blue-text' },
				{ name: 'Up', token: 'up' },
				{ name: 'Ink · zinc 50', token: 'ink' },
				{ name: 'Ink 2', token: 'ink-2' },
				{ name: 'Line', token: 'line' },
				{ name: 'Wash', token: 'wash' },
				{ name: 'Paper', token: 'paper' },
				{ name: 'Screen · zinc 800', token: 'screen' }
			]
		}
	];
	const typeScale = [
		{
			style: 'display',
			spec: 'Display · 32/40 · 600 · −2.2%',
			sample: 'Phoenix rents rise for a fourth month'
		},
		{
			style: 'title',
			spec: 'Title · 20/28 · 600 · −1.7%',
			sample: 'I ran 40 Indianapolis duplexes. Six still cash flow.'
		},
		{
			style: 'body',
			spec: 'Body · 15/22 · 400 · −1.1%',
			sample: 'Median rent hit $2,140 in October while price cuts spread across the east valley.'
		},
		{
			style: 'meta',
			spec: 'Meta · 13/18 · 400 · −1.1%',
			sample: 'RealTalk · Nov 10, 2026 · 6 min read · Sources'
		}
	];
	const illustrated = ['all', 'single-family', 'multifamily', 'land'];
	const rules = [
		'Blue is the one main action.',
		'Green is up. Ink is down.',
		'Every number has a source and a date.',
		'Every post looks the same.',
		'No new tokens.',
		'Subtract first.'
	];

	/** Writes the chip's live background color, as hex, into the swatch's [data-hex] label. */
	function hexOf(chip) {
		const label = chip.parentElement.querySelector('[data-hex]');
		const update = () => {
			const [r, g, b] = getComputedStyle(chip).backgroundColor.match(/\d+/g).map(Number);
			label.textContent =
				'#' +
				[r, g, b]
					.map((v) => v.toString(16).padStart(2, '0'))
					.join('')
					.toUpperCase();
		};
		update();
		const watch = new MutationObserver(update);
		watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
		return { destroy: () => watch.disconnect() };
	}

	const DEMO_DELETE_MS = 1200;
	let confirmDemoOpen = $state(false);
	let confirmDemoNote = $state('');

	function demoDelete() {
		return new Promise((resolve) => setTimeout(resolve, DEMO_DELETE_MS)).then(() => {
			confirmDemoNote = 'Deleted (demo, nothing was removed).';
		});
	}

	// 02 Buttons, tags, avatars, forum categories
	const buttonStates = [
		{ label: 'Rest' },
		{ label: 'Focus', focus: true },
		{ label: 'Disabled · 40%', disabled: true }
	];
	let forumCategory = $state('all');

	let searchValue = $state('');

	let selectedStrategy = $state('cashflow');
	let filterLow = $state(250000);
	let filterHigh = $state(450000);
	const filterHistogram = [1, 2, 3, 5, 8, 12, 16, 20, 22, 18, 14, 10, 6, 4, 3, 2, 1];

	let listingFavorite = $state(false);

	// ImmersiveMap demo: the globe, then a fly-in to the east valley where a smooth
	// "rent growth" field stands as 3D blocks on the map ramp, with three price pins.
	const phoenix = { lat: 33.4152, lon: -111.8315 };
	const demoBlocks = blockGrid({
		center: phoenix,
		rows: 7,
		cols: 7,
		cellMeters: 500,
		value: (r, c) => Math.max(0.05, 0.5 + 0.45 * Math.sin(r * 0.8) * Math.cos(c * 0.7))
	});
	const demoOverlays = [
		{
			id: 'rent-growth',
			type: 'extrusion',
			data: demoBlocks.data,
			opacity: 0.85,
			paint: (f) =>
				`color-mix(in srgb, var(--rt-map-ramp-end) ${Math.round(f.properties.value * 100)}%, var(--rt-map-ramp-start))`
		}
	];
	const demoPins = [
		{ id: 'a', row: 1, col: 2, label: '$412k', direction: 'down' },
		{ id: 'b', row: 4, col: 5, label: '$455k' },
		{ id: 'c', row: 6, col: 1, label: '$389k', direction: 'up' }
	].map((p) => ({ ...p, ...demoBlocks.cellCenter(p.row, p.col) }));
	let demoSelected = $state('a');
	let demoMap = $state();
	let demoCamera = $state({ zoom: 1.6, bearing: 0, pitch: 0 });
</script>

<svelte:head>
	<title>RealTalk — design system</title>
</svelte:head>

{#snippet backArrow()}
	<svg
		width="20"
		height="20"
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		stroke-width="2"
		stroke-linecap="round"
		stroke-linejoin="round"
		aria-hidden="true"
	>
		<path d="M19 12H5M12 19l-7-7 7-7" />
	</svg>
{/snippet}

<main>
	<!-- 00 Logo and brand -->
	<section class="board">
		<p class="board__no">00 · Logo and brand</p>

		<h2>Mark</h2>
		<div class="marks">
			{#each logoTones as t (t.tone)}
				<figure>
					<Logo kind="tile" tone={t.tone} size={160} />
					<figcaption>{t.label}</figcaption>
				</figure>
			{/each}
		</div>

		<h2>Lockup</h2>
		<div class="lockups">
			{#each ['blue', 'paper', 'zinc'] as tone (tone)}
				<div class="lockup lockup--{tone}" data-theme={tone === 'zinc' ? 'dark' : 'light'}>
					<Logo kind="lockup" {tone} size={52} />
				</div>
			{/each}
		</div>
		<p class="note">
			Always lowercase. The mark sits on the word’s baseline, its roof at cap height, on a 24px
			pixel grid. Mark alone only at 48px and under.
		</p>

		<h2>Social</h2>
		<div class="social">
			<div class="social__card" data-theme="light">
				<p class="social__line">
					<span class="social__soft">Real deals.</span>
					<span class="social__soft">Real people.</span>
					<span>Real talk.</span>
				</p>
				<span class="social__lockup"><Logo kind="lockup" tone="blue" size={34} /></span>
			</div>
			<div class="social__side">
				<Logo kind="tile" tone="blue" size={200} />
				<span class="note">Profile picture · 400 × 400</span>
				<div class="favicons">
					<Logo kind="tile" size={48} />
					<Logo kind="tile" size={32} />
					<Logo kind="tile" size={16} />
				</div>
				<span class="note">Favicon · 48 · 32 · 16 (lines drop at 16)</span>
			</div>
		</div>
		<p class="note">Link preview · 1200 × 630, shown at 60%</p>
	</section>

	<!-- 01 Foundations -->
	<section class="board">
		<p class="board__no">01 · Foundations</p>
		<Logo kind="lockup" tone="paper" size={20} tiled />
		<h1>Nothing left to subtract.</h1>
		<div class="counts">
			{#each counts as c (c.label)}
				<span class="count"><b>{c.n}</b>{c.label}</span>
			{/each}
		</div>

		<h2>Color</h2>
		{#each palettes as palette (palette.theme)}
			{#if palette.theme === 'dark'}<p class="swatch-group">Dark mode</p>{/if}
			<div class="swatches" class:swatches--dark={palette.theme === 'dark'}>
				{#each palette.swatches as s (s.name)}
					<div class="swatch">
						<span
							class="swatch__chip"
							data-theme={palette.theme}
							style:background="var(--rt-{s.token})"
							use:hexOf
						></span>
						<span class="swatch__name">{s.name}</span>
						<span class="note"><span data-hex></span><br />{s.role ?? ''}</span>
					</div>
				{/each}
			</div>
		{/each}
		<div class="screens">
			<div class="screen" data-theme="light">
				<b>Screen · light</b>
				<span class="note">Accent 8% → 2% over white. Every screen but profiles.</span>
			</div>
			<div class="screen" data-theme="dark">
				<b>Screen · dark</b>
				<span class="note">Zinc 800 with accent 4% → 0%. Cards sit on Paper.</span>
			</div>
		</div>
		<div class="ramp">
			<span class="ramp__bar"></span>
			<span><b>Map ramp</b> <span class="note">5 stops · maps and scores only</span></span>
		</div>

		<h2>Type · Inter</h2>
		<div class="type">
			{#each typeScale as t (t.style)}
				<div class="type__row">
					<span class="note">{t.spec}</span>
					<span class="type--{t.style}">{t.sample}</span>
				</div>
			{/each}
		</div>

		<h2>Shape, depth, icons</h2>
		<div class="shapes">
			<div class="shape">
				<span class="shape__demo shape__demo--s24"></span>
				<b>Squircle 24</b><span class="note">Fields, menus, images</span>
			</div>
			<div class="shape">
				<span class="shape__demo shape__demo--s40"></span>
				<b>Squircle 40</b><span class="note">Cards, sheets. Inside: 40 − padding</span>
			</div>
			<div class="shape">
				<span class="shape__demo shape__demo--pill"></span>
				<b>Pill</b>
				<span class="note">
					Buttons, tags, search. A full-width button in a card takes the card radius minus its
					inset.
				</span>
			</div>
			<div class="shape">
				<Avatar src={people.dana_flips} alt="" size={96} />
				<b>Circle</b><span class="note">People only</span>
			</div>
			<div class="shape">
				<span class="shape__demo shape__demo--lift"></span>
				<b>Lift</b><span class="note">Cards and menus</span>
			</div>
			<div class="shape">
				<span class="shape__demo shape__demo--center">
					<Button variant="icon" aria-label="Back">{@render backArrow()}</Button>
				</span>
				<b>Raise</b><span class="note">Thumbs, floating buttons</span>
			</div>
			<div class="shape">
				<span class="shape__demo shape__demo--center shape__icons shape__trend">
					<svg
						class="shape__trend--up"
						width="32"
						height="32"
						viewBox="0 0 24 24"
						aria-hidden="true"
					>
						<path d="M16 7h6v6" /><path d="m22 7-8.5 8.5-5-5L2 17" />
					</svg>
					<svg width="32" height="32" viewBox="0 0 24 24" aria-hidden="true">
						<path d="M16 17h6v-6" /><path d="m22 17-8.5-8.5-5 5L2 7" />
					</svg>
				</span>
				<b>Line icons · 2px</b><span class="note">Up is green. Down is ink.</span>
			</div>
			<div class="shape">
				<span class="shape__demo shape__demo--center shape__icons">
					{#each forumCategories.filter((c) => illustrated.includes(c.id)) as c (c.id)}
						<img src={c.icon} alt="" width="40" height="40" />
					{/each}
				</span>
				<b>Illustrated</b><span class="note">Categories only</span>
			</div>
		</div>

		<h2>Rules</h2>
		<ol class="rules">
			{#each rules as r, i (r)}
				<li><span class="note">{String(i + 1).padStart(2, '0')}</span><b>{r}</b></li>
			{/each}
		</ol>
	</section>

	<!-- 02 Buttons, tags, avatars, forum categories -->
	<section class="board">
		<p class="board__no">02 · Buttons, tags, avatars, forum categories</p>

		<h2>Buttons</h2>
		<div class="button-grid">
			{#each buttonStates as state (state.label)}
				<span class="note">{state.label}</span>
				<Button variant="primary" disabled={state.disabled} data-focus={state.focus || undefined}>
					Subscribe
				</Button>
				<Button variant="secondary" disabled={state.disabled} data-focus={state.focus || undefined}>
					Follow
				</Button>
				<Button variant="tertiary" disabled={state.disabled} data-focus={state.focus || undefined}>
					Learn more
				</Button>
				<Button
					variant="icon"
					aria-label="Back"
					disabled={state.disabled}
					data-focus={state.focus || undefined}
				>
					{@render backArrow()}
				</Button>
			{/each}
		</div>

		<h2>Celebrate</h2>
		<p class="note">
			Hover any button: it rises on a spring and picks up Raise; icons get a one-shot boop.
			<code>celebrate</code> fires Confetti on click — real wins only. Money rain when money comes back
			to a member; fireworks for the biggest moments.
		</p>
		<div class="row">
			<Button variant="primary" celebrate>Publish post</Button>
			<Button variant="secondary" celebrate>Lock in vote</Button>
			<Button variant="tertiary" onclick={() => moneyRain()}>Money rain</Button>
			<Button variant="tertiary" onclick={() => fireworks()}>Fireworks</Button>
		</div>

		<h2>Confirm</h2>
		<p class="note">
			ConfirmDialog: centered over a Screen veil, focus held inside, Escape or the veil cancels,
			focus goes back to the button that opened it. {confirmDemoNote}
		</p>
		<div class="row">
			<Button variant="destructive" onclick={() => (confirmDemoOpen = true)}>Delete post</Button>
		</div>
		<ConfirmDialog
			bind:open={confirmDemoOpen}
			title="Delete this post?"
			message="Replies to it go too. This can’t be undone."
			confirmLabel="Delete"
			pendingLabel="Deleting…"
			onconfirm={demoDelete}
		/>

		<h2>Forum categories</h2>
		<CategoryTabs active={forumCategory} onchange={(id) => (forumCategory = id)} />

		<div class="two-up">
			<div>
				<h2>Tags</h2>
				<div class="row">
					<Tag kind="sentiment" direction="up" label="Bull" />
					<Tag kind="sentiment" direction="down" label="Bear" />
					<Tag kind="sentiment" direction="up" label="+$150/mo" />
					<Tag kind="price" was="$425,000" label="$412,500" />
				</div>
			</div>
			<div>
				<h2>Avatars</h2>
				<div class="row row--end">
					<Avatar src={people.dana_flips} alt="dana_flips" size={80} />
					<Avatar src={people.ravi_fourplex} alt="ravi_fourplex" size={56} />
					<Avatar src={people.marcus_brrrr} alt="marcus_brrrr" size={40} />
					<Avatar src={people.tasha_6doors} alt="tasha_6doors" size={32} />
					<span class="avatar-stack">
						<AvatarGroup
							people={[
								{ src: people.person_5, alt: '' },
								{ src: people.person_6, alt: '' },
								{ src: people.marcus_brrrr, alt: '' },
								...Array.from({ length: 12 }, (_, i) => ({ alt: `more ${i}` }))
							]}
							max={3}
						/>
					</span>
				</div>
				<span class="note">80 · 56 · 40 · 32</span>
			</div>
		</div>
	</section>

	<InputsBoard />

	<DataBoard />

	<PatternsBoard />

	<FeedBoard />

	<MapDesktopBoard />

	<ProfileBoard />

	<VideoBoard />

	<TrustBoard />

	<LandlordBoard />

	<SettingsBoard />

	<PremiumBoard />

	<NewsKitBoard />

	<NewsBoard />

	<NewsBoard menuOpen />

	<ArticleBoard />

	<ArticleThreadBoard />

	<CalculatorBoard />

	<ForumsBoard />

	<ComposerBoard />

	<AppBoard />

	<LiveBoard />

	<PhoneArticlesBoard />

	<PortfolioHoldingsBoard />

	<section>
		<h2>Search map</h2>
		<div class="narrow" style="height: 32rem;">
			<SearchMap
				bind:searchValue
				placeholder="Mesa, AZ"
				pins={[
					{ x: 20, y: 25 },
					{ x: 55, y: 20 },
					{ x: 35, y: 45, callout: '$412k', calloutDirection: 'down' },
					{ x: 70, y: 50 },
					{ x: 25, y: 70 }
				]}
				homesCount={312}
				listings={[
					{ price: 412500, originalPrice: 425000, specs: '3 bd · 2 ba · Mesa', priceCut: true },
					{ price: 455000, specs: 'Duplex · Mesa' }
				]}
				onfilter={() => {}}
				onlistingclick={() => {}}
			/>
		</div>
	</section>

	<section>
		<h2>ImmersiveMap</h2>
		<p class="immersive-demo__hint">
			Drag to pan, scroll to zoom, right-drag (or Ctrl-drag, or two fingers) to tilt and turn. Zoom {demoCamera.zoom.toFixed(
				1
			)} · bearing {Math.round((demoCamera.bearing * 180) / Math.PI)}° · pitch
			{Math.round((demoCamera.pitch * 180) / Math.PI)}°
		</p>
		<div class="immersive-demo">
			<ImmersiveMap
				bind:this={demoMap}
				label="The globe; east valley blocks colored by rent growth"
				camera={{ lat: 28, lon: -100, zoom: 1.6, bearing: 0, pitch: 0 }}
				overlays={demoOverlays}
				markers={demoPins}
				oncamerachange={(p) => (demoCamera = p)}
			>
				{#snippet marker(m)}
					<MapPin
						label={m.label}
						direction={m.direction}
						selected={demoSelected === m.id}
						onclick={() => (demoSelected = m.id)}
					/>
				{/snippet}
			</ImmersiveMap>
		</div>
		<div class="immersive-demo__actions">
			<Button
				variant="tertiary"
				onclick={() =>
					demoMap?.fly(
						{ ...phoenix, zoom: 13.4, bearing: -0.6, pitch: 1.05 },
						{ duration: 4, altitudeStyle: 'overviewFirst' }
					)}>Fly to Phoenix</Button
			>
			<Button variant="tertiary" onclick={() => demoMap?.toggleTilt()}>Tilt</Button>
			<Button variant="tertiary" onclick={() => demoMap?.resetNorth()}>North up</Button>
			<Button
				variant="tertiary"
				onclick={() =>
					demoMap?.fly(
						{ lat: 28, lon: -100, zoom: 1.6, bearing: 0, pitch: 0 },
						{ duration: 3, altitudeStyle: 'overviewFirst' }
					)}>Back to the globe</Button
			>
		</div>
	</section>

	<section>
		<h2>Filter sheet</h2>
		<FilterSheet
			priceBars={filterHistogram}
			priceMin={250000}
			priceMax={450000}
			bind:priceLow={filterLow}
			bind:priceHigh={filterHigh}
			strategies={[
				{
					id: 'cashflow',
					icon: 'trend-up',
					title: 'Cash flow',
					subtitle: 'Rent covers every cost'
				},
				{
					id: 'appreciation',
					icon: 'poll',
					title: 'Appreciation',
					subtitle: 'Bet on the market rising'
				},
				{
					id: 'fixrefi',
					icon: 'wrench',
					title: 'Fix and refinance',
					subtitle: 'Buy, rehab, pull cash out'
				}
			]}
			bind:selectedStrategy
			homesCount={312}
			onclose={() => {}}
			onclearall={() => {}}
			onshowhomes={() => {}}
		/>
	</section>

	<section>
		<h2>Radio card</h2>
		<div class="narrow">
			<RadioCard
				icon="trend-up"
				title="Cash flow"
				subtitle="Rent covers every cost"
				selected={true}
				onselect={() => {}}
			/>
		</div>
	</section>

	<section>
		<h2>Listing detail</h2>
		<ListingDetail
			imageCount={3}
			bind:isFavorite={listingFavorite}
			title="3/2 ranch in Mesa"
			specs="3 bd · 2 ba · 1,480 sq ft"
			stats={[
				{ label: 'Cash flow', value: '-$196' },
				{ label: 'Price cut', value: '↘' },
				{ label: 'Replies', value: '14' }
			]}
			postedByName="Dana"
			postedByMeta="6 doors · investing since 2021"
			verifiedCaption="6 sources, each dated"
			originalPrice={425000}
			price={412500}
			cutLabel="Cut Nov 2, 2026"
			onback={() => {}}
			oncta={() => {}}
		/>
	</section>
</main>

<style>
	.wide-demo {
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		overflow: hidden;
		box-shadow: var(--rt-shadow-lift);
	}

	.phone-demo {
		width: 390px;
		max-width: 100%;
		padding: 0.5rem 0;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		overflow: hidden;
	}

	main {
		max-width: 74rem;
		margin: 0 auto;
		padding: 6rem 1.5rem;
		display: flex;
		flex-direction: column;
		gap: 6rem;
	}

	/* One canvas artboard. */
	.board {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 1.5rem;
	}
	.board > :global(*) {
		max-width: 100%;
	}
	.board h2 {
		margin: 3rem 0 0;
	}
	.board__no {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.note {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		margin: 0;
	}

	/* 00 Brand */
	.marks {
		display: flex;
		flex-wrap: wrap;
		gap: 2rem;
	}
	.marks figure {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		margin: 0;
	}
	.marks figcaption {
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
	}
	.lockups {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
		gap: 1.5rem;
		width: 100%;
	}
	.lockup {
		height: 12.5rem;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
	}
	.lockup--blue {
		background: var(--rt-blue);
	}
	.lockup--paper {
		background: var(--rt-paper);
		outline: 1px solid var(--rt-line);
		outline-offset: -1px;
	}
	.lockup--zinc {
		background: var(--rt-screen);
	}
	.social {
		display: flex;
		flex-wrap: wrap;
		gap: 2rem;
		align-items: flex-start;
	}
	.social__card {
		position: relative;
		width: 45rem;
		max-width: 100%;
		aspect-ratio: 1200 / 630;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-blue);
		color: var(--rt-on-cta);
		overflow: hidden;
	}
	.social__line {
		position: absolute;
		left: 2.5rem;
		top: 2.25rem;
		margin: 0;
		display: flex;
		flex-direction: column;
		font-size: 2.75rem;
		line-height: 3.25rem;
		letter-spacing: -0.03em;
	}
	.social__soft {
		color: color-mix(in srgb, var(--rt-on-cta) 60%, transparent);
	}
	.social__lockup {
		position: absolute;
		right: 2.5rem;
		bottom: 2.25rem;
	}
	.social__side {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
	}
	.favicons {
		display: flex;
		align-items: flex-end;
		gap: 1rem;
		margin-top: 0.75rem;
	}

	/* 01 Foundations */
	.counts {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}
	.count {
		display: inline-flex;
		align-items: center;
		gap: 0.375rem;
		height: 2.25rem;
		padding: 0 1rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
	}
	.count b {
		color: var(--rt-ink);
		font-weight: 600;
	}
	.swatch-group {
		margin: 1rem 0 0;
		font-weight: 600;
	}
	.swatches {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(7rem, 1fr));
		gap: 1rem;
		width: 100%;
		color: var(--rt-ink);
	}
	.swatch {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.swatch__chip {
		height: 6rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		outline: 1px solid var(--rt-line);
		outline-offset: -1px;
	}
	.swatches--dark .swatch__chip {
		height: 4rem;
	}
	.swatch__name {
		font-weight: 600;
	}
	.screens {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
		gap: 1rem;
		width: 100%;
	}
	.screen {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		height: 7.5rem;
		box-sizing: border-box;
		padding: 1.25rem 1.5rem;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-screen-tint), var(--rt-screen);
		color: var(--rt-ink);
		outline: 1px solid var(--rt-line);
		outline-offset: -1px;
	}
	.screen b {
		font-weight: 600;
	}
	.ramp {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 1.5rem;
	}
	.ramp__bar {
		width: 25rem;
		max-width: 100%;
		height: 2.5rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-map-ramp);
	}
	.ramp b {
		font-weight: 600;
	}
	.type {
		width: 100%;
		border-top: 1px solid var(--rt-line);
	}
	.type__row {
		display: grid;
		grid-template-columns: 13.75rem minmax(0, 1fr);
		gap: 1.5rem;
		align-items: baseline;
		padding: 1.25rem 0;
		border-bottom: 1px solid var(--rt-line);
	}
	@media (max-width: 40rem) {
		.type__row {
			grid-template-columns: 1fr;
			gap: 0.5rem;
		}
	}
	.type--display {
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}
	.type--title {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.type--body {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		letter-spacing: var(--rt-body-tracking);
	}
	.type--meta {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
	}
	.shapes {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
		gap: 1.5rem;
		width: 100%;
	}
	.shape {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.75rem;
	}
	.shape b {
		font-weight: 600;
	}
	.shape__demo {
		width: 7.5rem;
		height: 6rem;
		background: var(--rt-wash);
		corner-shape: var(--rt-corner-shape);
	}
	.shape__demo--s24 {
		border-radius: var(--rt-radius-squircle-24);
	}
	.shape__demo--s40 {
		border-radius: var(--rt-radius-squircle-40);
	}
	.shape__demo--pill {
		height: 3rem;
		margin: 1.5rem 0;
		border-radius: var(--rt-radius-pill);
		corner-shape: round;
	}
	.shape__demo--lift {
		border-radius: var(--rt-radius-squircle-40);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
	}
	.shape__demo--center {
		display: flex;
		align-items: center;
		background: none;
	}
	.shape__icons {
		width: auto;
		gap: 0.5rem;
	}
	.shape__trend {
		gap: 1rem;
	}
	.shape__trend svg {
		fill: none;
		stroke: var(--rt-ink);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.shape__trend .shape__trend--up {
		stroke: var(--rt-up);
	}
	.rules {
		margin: 0;
		padding: 0;
		list-style: none;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
		gap: 1rem;
		width: 100%;
	}
	.rules li {
		display: flex;
		gap: 0.75rem;
		padding: 1.5rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
	}
	.rules b {
		font-weight: 600;
	}

	/* 02 Controls */
	.button-grid {
		display: grid;
		grid-template-columns: 8.75rem repeat(4, max-content);
		gap: 1.5rem 1rem;
		align-items: center;
		max-width: 100%;
		overflow-x: auto;
		padding: 0.25rem;
	}
	.board :global(.rt-category-tabs) {
		width: 100%;
	}
	.two-up {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr));
		gap: 5rem;
		width: 100%;
	}
	.two-up > div {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	.two-up h2 {
		margin: 3rem 0 0;
	}
	.row--end {
		align-items: flex-end;
	}
	.avatar-stack {
		margin-left: 1.5rem;
	}

	h1 {
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
		margin: 0;
	}

	.meta {
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
		margin: 0;
	}

	h2 {
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		margin: 0 0 1rem;
	}

	.row {
		display: flex;
		align-items: center;
		gap: 1rem;
		flex-wrap: wrap;
	}

	.fields {
		display: flex;
		flex-direction: column;
		gap: 1.25rem;
		max-width: 24rem;
	}

	.title {
		font-size: var(--rt-title-size);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
		margin: 0 0 0.25rem;
	}

	.body {
		font-size: var(--rt-body-size);
		color: var(--rt-ink-2);
		margin: 0 0 0.5rem;
	}

	.narrow {
		max-width: 26rem;
	}

	.feed {
		display: flex;
		flex-direction: column;
	}

	.profile {
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-lift);
		overflow: hidden;
	}

	.immersive-demo {
		height: 28rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		overflow: hidden;
	}
	.immersive-demo__hint {
		margin: 0 0 0.75rem;
		font-size: var(--rt-meta-size);
		color: var(--rt-ink-2);
		font-variant-numeric: tabular-nums;
	}
	.immersive-demo__actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 0.75rem;
	}
</style>
