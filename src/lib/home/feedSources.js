async function getJson(path) {
	try {
		const res = await fetch(path);
		if (!res.ok) return null;
		return await res.json();
	} catch {
		return null;
	}
}

const list = (value) => (Array.isArray(value) ? value : []);

export async function loadBreaking() {
	const body = await getJson('/api/v1/feed/breaking');
	const b = body?.breaking;
	return b?.id && b?.headline
		? { id: String(b.id), headline: b.headline, href: b.href || '#', time: b.time ?? '' }
		: null;
}

export async function loadTrending() {
	const t = (await getJson('/api/v1/feed/trending'))?.trending;
	if (!t?.headline) return null;
	return {
		id: String(t.id ?? t.headline),
		headline: t.headline,
		happening: t.happening ?? '',
		why: t.why_it_matters ?? '',
		todo: t.what_to_do ?? '',
		tool: t.tool?.href ? { label: t.tool.label || 'Run the numbers', href: t.tool.href } : null,
		also: list(t.also_trending)
			.filter((a) => a?.headline && a?.href)
			.map((a) => ({ headline: a.headline, href: a.href })),
		sources: t.sources ?? '',
		discussHref: t.discuss_href ?? '/',
		updatedAt: t.updated_at ?? ''
	};
}

export async function loadBehindTheShine() {
	const i = (await getJson('/api/v1/textletter/issues/latest'))?.issue;
	if (!i?.url || !i?.sent_at) return null;
	return {
		id: String(i.id ?? i.number),
		number: i.number ?? null,
		sentAt: i.sent_at,
		bullets: list(i.bullets).filter(Boolean).slice(0, 6),
		image: i.image_url ?? '',
		url: i.url
	};
}

export async function loadCalendar() {
	const body = await getJson('/api/v1/feed/calendar');
	return list(body?.events)
		.filter((e) => e?.name && e?.date)
		.map((e) => ({
			id: String(e.id ?? `${e.name}-${e.date}`),
			name: e.name,
			date: e.date,
			impact: e.impact === 'high' ? 'high' : 'normal',
			question: e.question || e.name,
			why: e.why_it_matters ?? '',
			href: e.href ?? ''
		}))
		.sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
}

export async function loadLiveEvents() {
	const body = await getJson('/api/v1/events/upcoming');
	return list(body?.events)
		.filter((e) => e?.title && e?.starts_at)
		.map((e) => ({
			id: String(e.id ?? e.starts_at),
			title: e.title,
			show: e.show ?? '',
			startsAt: e.starts_at,
			href: e.href || '/podcasts'
		}));
}

export async function loadXPosts() {
	const body = await getJson('/api/v1/feed/x-posts');
	return list(body?.posts)
		.filter((p) => p?.id && p?.text && p?.url)
		.map((p) => ({
			id: String(p.id),
			text: p.text,
			url: p.url,
			image: p.image_url ?? '',
			createdAt: p.created_at ?? '',
			replies: p.replies ?? 0,
			reposts: p.reposts ?? 0,
			likes: p.likes ?? 0
		}));
}

const CREATOR_ACTIONS = {
	youtube: 'Watch on YouTube',
	podcast: 'Listen to the episode',
	blog: 'Read the post',
	x: 'View on X',
	instagram: 'View on Instagram',
	bluesky: 'View on Bluesky'
};

export async function loadCreatorPosts() {
	const body = await getJson('/api/v1/feed/creators');
	return list(body?.posts)
		.filter(
			(p) => p?.id && p?.creator && p?.url && (p.title || p.text) && p.platform in CREATOR_ACTIONS
		)
		.map((p) => ({
			id: p.id,
			platform: p.platform,
			creator: p.creator,
			title: p.title || p.text,
			url: p.url,
			action: CREATOR_ACTIONS[p.platform],
			image: p.image_url ?? '',
			createdAt: p.published_at ?? ''
		}));
}

export async function loadConcepts() {
	const body = await getJson('/api/v1/feed/concepts');
	return list(body?.concepts).filter((c) => c?.id && c.title && c.text && c.book && c.author);
}

export async function loadShorts() {
	const body = await getJson('/api/v1/shorts');
	return list(body?.shorts)
		.filter((s) => s?.url && s?.title)
		.map((s) => ({
			id: String(s.id ?? s.url),
			title: s.title,
			image: s.thumbnail ?? '',
			imageAlt: s.title,
			duration: s.duration ?? '',
			href: s.url,
			show: s.show ?? '',
			publishedAt: s.published_at ?? ''
		}));
}

export async function loadMemberWins() {
	const body = await getJson('/api/v1/member-wins');
	return list(body?.wins)
		.filter((w) => w?.id && w?.sentence && w?.first_name)
		.map((w) => ({
			id: String(w.id),
			firstName: w.first_name,
			city: w.city ?? '',
			strategy: w.strategy ?? '',
			image: w.photo_url ?? '',
			sentence: w.sentence,
			handle: w.handle ?? '',
			learn: w.learn?.href ? { label: w.learn.label || 'Learn how', href: w.learn.href } : null,
			approvedAt: w.approved_at ?? ''
		}));
}

export async function loadDealOfTheWeek() {
	const d = (await getJson('/api/v1/deal-of-the-week'))?.deal;
	if (!d?.id || !d?.city) return null;
	return {
		id: String(d.id),
		city: d.city,
		price: Number(d.price) || null,
		rent: Number(d.rent) || null,
		details: d.details ?? '',
		analyses: d.analyses ?? 0,
		endsAt: d.ends_at ?? '',
		postedAt: d.posted_at ?? '',
		href: d.href || '/'
	};
}

export async function loadQuiz() {
	const q = (await getJson('/api/v1/feed/quiz'))?.quiz;
	const options = list(q?.options).filter((o) => o?.id && o?.label);
	if (!q?.id || !q?.question || options.length < 2 || !q.answer) return null;
	return {
		id: String(q.id),
		question: q.question,
		options: options.map((o) => ({ id: String(o.id), label: o.label })),
		answer: String(q.answer),
		explanation: q.explanation ?? '',
		topic: q.topic ?? ''
	};
}

export async function loadFacts() {
	const body = await getJson('/api/v1/feed/facts');
	return list(body?.facts)
		.filter((f) => f?.id && f?.text)
		.map((f) => ({
			id: String(f.id),
			text: f.text,
			topic: f.topic ?? '',
			source: f.source ?? '',
			asOf: f.as_of ?? ''
		}));
}

export async function loadBetterGuests() {
	const body = await getJson('/api/v1/better-guests/properties');
	const toProperty = (p) =>
		p?.id && p?.name && p?.url
			? {
					id: String(p.id),
					name: p.name,
					town: p.town ?? '',
					image: p.photo_url ?? '',
					facts: list(p.facts).filter(Boolean),
					url: p.url,
					listedAt: p.listed_at ?? ''
				}
			: null;
	return {
		featured: toProperty(body?.property_of_the_week),
		recent: list(body?.new_properties).map(toProperty).filter(Boolean)
	};
}

export async function loadGetawayPick() {
	const p = (await getJson('/api/v1/coast-to-coast/property-of-the-week'))?.property;
	return p?.id && p?.name && p?.url
		? { id: String(p.id), name: p.name, town: p.town ?? '', special: p.special ?? '', url: p.url }
		: null;
}

export async function loadMakeover() {
	const m = (await getJson('/api/v1/feed/before-after'))?.makeover;
	if (!m?.id || !m?.title || !m?.before_url || !m?.after_url) return null;
	return {
		id: String(m.id),
		title: m.title,
		meta: [m.first_name, m.city].filter(Boolean).join(' · '),
		before: m.before_url,
		after: m.after_url,
		href: m.href ?? ''
	};
}

export async function loadMarketSnapshots(ids, size) {
	const groups = Array.from({ length: Math.ceil(ids.length / size) }, (_, n) =>
		ids.slice(n * size, (n + 1) * size)
	);
	const found = await Promise.all(
		groups.map((group) =>
			getJson(`/api/v1/research/snapshot?ids=${group.map(encodeURIComponent).join(',')}`)
		)
	);
	return found.flatMap((body) => list(body?.markets));
}

export async function loadEmployers() {
	return list((await getJson('/api/v1/research/employers'))?.employers);
}

export async function listNewMembers(limit = 6) {
	const body = await getJson(`/api/v1/members/recent?limit=${limit}`);
	return list(body?.members)
		.filter((m) => m?.handle)
		.map((m) => ({
			handle: m.handle,
			displayName: m.display_name ?? '',
			avatarSrc: m.avatar_url ?? '',
			location: m.location ?? '',
			role: m.role ?? '',
			joinedAt: m.joined_at ?? ''
		}));
}
