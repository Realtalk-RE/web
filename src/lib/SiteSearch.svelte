<script>
	import { goto, afterNavigate } from '$app/navigation';
	import SearchOverlay from '#lib/components/SearchOverlay/SearchOverlay.svelte';
	import { cities } from '#lib/components/Tag/cities.js';
	import { listArticles } from '#lib/articles.js';
	import { listListings, searchCities } from '#lib/listings/data.js';
	import { allMarkets, listProfiles } from '#lib/market/markets.js';
	import { isSubscribed, toggleSubscription } from '#lib/market/subscriptions.svelte.js';
	import { listFeed, searchPeople, topPosts } from '#lib/forums/api.js';
	import { placeName, searchPlaces } from '#lib/learn/markets/data.js';
	import { ALL_EPISODES, listEpisodes, listShows } from '#lib/podcasts/data.js';
	import { FORUMS, forumById, forumOf } from '#lib/forums/channels.js';
	import { roleLabel } from '#lib/squad/squad.js';
	import { viewportVariant } from '#lib/viewport.svelte.js';

	let { open = $bindable(false), query = $bindable(''), standalone = false } = $props();

	const RECENTS_KEY = 'rt-recent-searches';
	const MAX_RECENTS = 3;
	const MAX_PER_KIND = 4;
	const POPULAR_POSTS = 3;
	const POPULAR_ARTICLES = 3;
	const SUGGESTED_PEOPLE = 12;
	const TOPIC_IDS = [
		'house-hacking',
		'brrrr',
		'flips-and-fixers',
		'taxes',
		'financing',
		'multifamily-and-commercial',
		'contractor-bids',
		'analyze-my-deal'
	];
	const FEED_LIMIT = 40;

	const viewport = viewportVariant(768);

	let scope = $state('all');
	let recents = $state([]);
	let articles = $state([]);
	let listings = $state([]);
	let posts = $state([]);
	let profiles = $state({});
	let people = $state([]);
	let suggested = $state([]);
	let cityHits = $state([]);
	let researchHits = $state([]);
	let shows = $state([]);
	let episodes = $state([]);
	let loaded = false;

	const dollars = (value) => `$${Math.round(value).toLocaleString('en-US')}`;
	const percent = (value) => `${Math.abs(value).toFixed(1)}%`;
	const normalize = (text) =>
		String(text ?? '')
			.toLowerCase()
			.normalize('NFKD')
			.replace(/[^a-z0-9]+/g, ' ')
			.trim();

	const terms = $derived(normalize(query).split(' ').filter(Boolean));

	function ranked(items) {
		const phrase = terms.join(' ');
		return items
			.filter((item) => terms.every((term) => item.haystack.includes(term)))
			.sort((a, b) => Number(b.haystack.startsWith(phrase)) - Number(a.haystack.startsWith(phrase)))
			.slice(0, MAX_PER_KIND);
	}

	const propertyItems = $derived(
		listings.map((l) => ({
			id: `property:${l.id}`,
			kind: 'Property',
			title: l.title || l.address,
			meta: [dollars(l.price), l.specs].filter(Boolean).join(' · '),
			href: `/map?home=${encodeURIComponent(l.id)}`,
			haystack: normalize(`${l.title} ${l.address} ${l.specs} ${l.propertyType}`)
		}))
	);

	const articleItems = $derived(
		articles.map((a) => ({
			id: `article:${a.id}`,
			kind: 'Article',
			title: a.headline,
			meta: [a.author || a.outlet, a.time].filter(Boolean).join(' · '),
			href: a.href,
			img: a.image,
			haystack: normalize(`${a.headline} ${a.dek} ${a.topicLabel}`)
		}))
	);

	const forumItems = $derived(
		posts.map((p) => ({
			id: `forum:${p.id}`,
			kind: 'Forum post',
			title: p.body.length > 80 ? `${p.body.slice(0, 77)}…` : p.body,
			meta: `${p.handle} · ${p.comments} replies`,
			href: `/forums/${p.id}`,
			haystack: normalize(`${p.body} ${p.handle}`)
		}))
	);

	const marketItems = $derived(
		allMarkets.map((m) => {
			const profile = profiles[m.code];
			const growth = profile?.rent_growth_1y;
			const meta =
				profile?.median_rent && typeof growth === 'number'
					? `Rent ${dollars(profile.median_rent)} · ${growth >= 0 ? 'up' : 'down'} ${percent(growth)}`
					: `${m.code} market`;
			return {
				id: `market:${m.code}`,
				kind: 'Market',
				title: m.name,
				meta,
				href: `/map?market=${m.code}`,
				haystack: normalize(`${m.name} ${m.code} ${m.place ?? ''} market city`)
			};
		})
	);

	const peopleItems = $derived(
		people.map((p) => ({
			id: `person:${p.handle}`,
			kind: 'Person',
			title: p.displayName || p.handle,
			meta: `@${p.handle} · ${p.followers} ${p.followers === 1 ? 'follower' : 'followers'}`,
			img: p.avatarSrc,
			href: `/profile/${encodeURIComponent(p.handle)}`,
			haystack: normalize(`${p.handle} ${p.displayName}`)
		}))
	);

	$effect(() => {
		const words = query.trim();
		if (!open || words.length < 2) {
			people = [];
			return;
		}
		const timer = setTimeout(async () => {
			people = await searchPeople(words, { limit: MAX_PER_KIND * 2 })
				.then((page) => page.people)
				.catch(() => []);
		}, 250);
		return () => clearTimeout(timer);
	});

	$effect(() => {
		const words = query.trim();
		if (!open || words.length < 2) {
			cityHits = [];
			return;
		}
		const controller = new AbortController();
		const timer = setTimeout(async () => {
			try {
				cityHits = await searchCities(words, controller.signal);
			} catch {
				return;
			}
		}, 200);
		return () => {
			clearTimeout(timer);
			controller.abort();
		};
	});

	$effect(() => {
		const words = query.trim();
		if (!open || words.length < 2) {
			researchHits = [];
			return;
		}
		let live = true;
		const timer = setTimeout(async () => {
			const found = await searchPlaces(words).catch(() => []);
			if (live) researchHits = found.filter((r) => r.kind === 'market').slice(0, 3);
		}, 200);
		return () => {
			live = false;
			clearTimeout(timer);
		};
	});

	const researchItems = $derived(
		researchHits.map((r) => ({
			id: `research:${r.id}`,
			kind: 'Market research',
			title: placeName(r),
			meta: 'David’s take, scores, jobs, schools and neighborhoods',
			href: `/map/markets/${r.id}`,
			haystack: normalize(`${r.name} ${r.state} market research city`)
		}))
	);

	const cityItems = $derived(
		cityHits
			.filter(
				(c) =>
					!allMarkets.some(
						(m) =>
							Math.abs(m.center.lat - c.latitude) < 0.5 &&
							Math.abs(m.center.lon - c.longitude) < 0.5
					)
			)
			.map((c) => ({
				id: `city:${c.name}:${c.state}:${c.latitude}`,
				kind: 'City',
				title: `${c.name}, ${c.state}`,
				meta: 'Open on the map',
				href: `/map?lat=${c.latitude}&lon=${c.longitude}`,
				haystack: normalize(`${c.name} ${c.state}`)
			}))
	);

	const podcastItems = $derived.by(() => {
		const names = new Map(shows.map((show) => [show.id, show.name]));
		return episodes.map((e) => {
			const show = names.get(e.showId) ?? e.show;
			return {
				id: `podcast:${e.id}`,
				kind: 'Podcast',
				title: e.title,
				meta: [show, e.date].filter(Boolean).join(' · '),
				img: e.image || '',
				href: `/podcasts/${e.id}`,
				haystack: normalize(`${e.title} ${show} ${e.summary ?? ''}`)
			};
		});
	});

	const results = $derived(
		terms.length
			? [
					...ranked(propertyItems),
					...ranked(articleItems),
					...ranked(forumItems),
					...ranked(researchItems),
					...ranked(marketItems),
					...ranked(cityItems),
					...ranked(peopleItems),
					...ranked(podcastItems)
				]
			: []
	);

	const marketCards = $derived(
		allMarkets.map((m) => {
			const profile = profiles[m.code];
			const hasData = profile?.median_rent && typeof profile?.rent_growth_1y === 'number';
			return {
				code: m.code,
				name: m.name,
				metric: hasData ? 'Rent' : (m.place ?? 'Market'),
				value: hasData ? dollars(profile.median_rent) : '',
				change: hasData ? percent(profile.rent_growth_1y) : '',
				up: hasData && profile.rent_growth_1y >= 0,
				color: cities[m.code]?.ink,
				following: isSubscribed(m.code),
				href: `/map?market=${m.code}`
			};
		})
	);

	const topicChips = TOPIC_IDS.map((id) => FORUMS.find((forum) => forum.id === id)).map(
		(forum) => ({
			label: forum.label,
			icon: forum.icon,
			href: `/forums?forum=${forum.id}`
		})
	);

	const peopleCards = $derived(
		suggested.map((p) => ({
			name: p.displayName.trim().split(/\s+/)[0] || p.handle,
			seed: p.handle,
			note: roleLabel(p.role),
			img: p.avatarSrc,
			href: `/profile/${encodeURIComponent(p.handle)}`
		}))
	);

	const counted = (count, one, many) =>
		count ? { value: count.toLocaleString('en-US'), caption: count === 1 ? one : many } : {};

	const popular = $derived([
		...topPosts(posts, POPULAR_POSTS).map((p) => {
			const forum = forumById(forumOf(p));
			return {
				title: p.body,
				meta: `${forum.label} · ${p.embed ? 'Deal' : 'Forum post'}`,
				href: `/forums/${p.id}`,
				img: p.embed?.property?.image,
				icon: forum.icon,
				...counted(p.comments, 'reply', 'replies')
			};
		}),
		...articles.slice(0, POPULAR_ARTICLES).map((a) => ({
			title: a.headline,
			meta: [a.topicLabel || a.author || a.outlet, 'Article'].filter(Boolean).join(' · '),
			href: a.href,
			img: a.image
		}))
	]);

	function readList(key) {
		try {
			const saved = JSON.parse(localStorage.getItem(key) ?? '[]');
			return Array.isArray(saved) ? saved.filter((v) => typeof v === 'string') : [];
		} catch {
			return [];
		}
	}

	function writeList(key, list) {
		try {
			localStorage.setItem(key, JSON.stringify(list));
		} catch {
			return;
		}
	}

	function remember(text) {
		const trimmed = text.trim();
		if (!trimmed) return;
		recents = [trimmed, ...recents.filter((r) => r.toLowerCase() !== trimmed.toLowerCase())].slice(
			0,
			MAX_RECENTS
		);
		writeList(RECENTS_KEY, recents);
	}

	function select(item) {
		remember(query);
		open = false;
		goto(item.href);
	}

	function load() {
		if (loaded) return;
		loaded = true;
		listArticles().then(
			(list) => (articles = list),
			() => {}
		);
		listListings().then(
			(list) => (listings = list),
			() => {}
		);
		listProfiles().then(
			(map) => (profiles = map),
			() => {}
		);
		listFeed({ category: 'all', limit: FEED_LIMIT }).then(
			(list) => (posts = list),
			() => {}
		);
		searchPeople('', { limit: SUGGESTED_PEOPLE }).then(
			(page) => (suggested = page.people),
			() => {}
		);
		listShows().then(
			(list) => (shows = list),
			() => {}
		);
		listEpisodes(ALL_EPISODES).then(
			(list) => (episodes = list),
			() => {}
		);
	}

	$effect(() => {
		if (!open) {
			query = '';
			scope = 'all';
			return;
		}
		recents = readList(RECENTS_KEY);
		load();
	});

	$effect(() => {
		const onKey = (event) => {
			if (standalone) return;
			if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
				event.preventDefault();
				open = !open;
			} else if (event.key === 'Escape' && open) {
				open = false;
			}
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	});

	afterNavigate(() => {
		if (!standalone) open = false;
	});
</script>

<SearchOverlay
	{open}
	bind:query
	bind:scope
	variant={viewport.variant}
	phoneField={standalone && viewport.variant === 'mobile'}
	cover={!standalone}
	origin={() =>
		document.getElementById(viewport.variant === 'mobile' ? 'rt-masthead-search' : 'rt-masthead-q')}
	{recents}
	markets={marketCards}
	topics={topicChips}
	topicsTitle="Topics in the forums"
	people={peopleCards}
	peopleHref="/people"
	{popular}
	popularTitle="Popular right now"
	{results}
	onselect={select}
	onclose={() => (standalone ? history.back() : (open = false))}
	onfollow={toggleSubscription}
/>
