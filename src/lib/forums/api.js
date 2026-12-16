// The forum API (apps/server internal/forums): posts, threads, replies, reactions, reposts,
// shares, polls and the member's forum profile. Reads are public — a signed-out visitor gets
// the feed, a signed-in one also gets their own reaction/repost/vote state — and every write
// carries the Clerk session token; the server checks ownership from that token, never from
// anything in the request body.
import { getToken } from 'svelte-clerk';
import { me } from './me.svelte.js';
import { SOCIAL_LINK_LIMIT, SOCIAL_NETWORKS } from './socials.js';

/** A request failed; `status` is the HTTP status (0 for a network error). */
export class ForumError extends Error {
	constructor(message, status) {
		super(message);
		this.status = status;
	}
}

async function request(method, path, body, { auth = true } = {}) {
	const headers = {};
	if (body !== undefined) headers['Content-Type'] = 'application/json';
	if (auth) {
		const token = await getToken().catch(() => null);
		if (token) headers.Authorization = `Bearer ${token}`;
	}
	let res;
	try {
		res = await fetch(`/api/v1${path}`, {
			method,
			headers,
			body: body === undefined ? undefined : JSON.stringify(body)
		});
	} catch {
		throw new ForumError('Can’t reach RealTalk right now. Check your connection.', 0);
	}
	if (res.status === 204) return null;
	const data = await res.json().catch(() => ({}));
	if (!res.ok) throw new ForumError(data?.error ?? 'Something went wrong.', res.status);
	return data;
}

// ---- time ----------------------------------------------------------------------------

/** "now", "5m", "3h", "2d", then "Nov 5". */
export function relativeTime(iso, now = Date.now()) {
	const seconds = Math.max(0, (now - new Date(iso).getTime()) / 1000);
	if (seconds < 60) return 'now';
	if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
	if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
	if (seconds < 7 * 86400) return `${Math.floor(seconds / 86400)}d`;
	return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/** "Ends in 23h" / "Ends in 3d" / "Ends in 12m". */
export function endsLabel(iso, now = Date.now()) {
	const minutes = Math.max(0, (new Date(iso).getTime() - now) / 60000);
	if (minutes < 60) return `Ends in ${Math.max(1, Math.ceil(minutes))}m`;
	if (minutes < 48 * 60) return `Ends in ${Math.ceil(minutes / 60)}h`;
	return `Ends in ${Math.ceil(minutes / 1440)}d`;
}

// ---- mapping -------------------------------------------------------------------------

const sentimentLabels = { up: 'Bull', down: 'Bear' };

/** A server post → the shape the forum screen renders. */
export function toPost(p) {
	return {
		id: p.id,
		parentId: p.parent_id || '',
		articleId: p.article_id || '',
		handle: p.handle,
		avatarSrc: p.avatar_url,
		category: p.category,
		cityLabel: p.city_label,
		sentiment: p.sentiment,
		sentimentLabel: sentimentLabels[p.sentiment] ?? '',
		body: p.body,
		createdAt: p.created_at,
		edited: p.edited,
		likes: p.reactions?.like ?? 0,
		bulls: p.reactions?.bull ?? 0,
		bears: p.reactions?.bear ?? 0,
		myReaction: p.my_reaction || '',
		comments: p.replies,
		reposts: p.reposts,
		reposted: p.reposted,
		shares: p.shares,
		views: p.views ?? 0,
		mine: p.mine,
		embed: toEmbed(p.embed),
		poll: p.poll
			? {
					id: p.poll.id,
					endsAt: p.poll.ends_at,
					closed: p.poll.closed,
					myVote: p.poll.my_vote || '',
					options: p.poll.options ?? []
				}
			: null
	};
}

function toEmbed(embed) {
	if (!embed) return null;
	if (embed.kind === 'property' && embed.property) {
		const p = embed.property;
		return {
			kind: 'property',
			property: {
				image: p.image,
				imageAlt: p.image_alt,
				near: p.near,
				price: p.price,
				originalPrice: p.original_price || undefined,
				specs: p.specs,
				rent: p.rent || undefined,
				costs: p.costs || undefined,
				cashFlow: p.cash_flow || undefined,
				caption: p.caption,
				date: p.date
			}
		};
	}
	if (embed.kind === 'calculation' && embed.calculation) {
		return { kind: 'calculation', calculation: { ...embed.calculation } };
	}
	return null;
}

/** A listing (from #lib/listings/data.js) → the property snapshot a post carries. */
export function listingToProperty(listing, today = new Date()) {
	const cashFlow = Number(String(listing.monthlyDelta ?? '').replace(/[^0-9.-]/g, '')) || 0;
	return {
		listing_id: listing.id,
		image: listing.image ?? '',
		image_alt: listing.imageAlt ?? listing.title ?? '',
		near: listing.near ?? '',
		price: listing.price,
		original_price: listing.originalPrice ?? 0,
		specs: listing.specs ?? '',
		rent: listing.rent ?? 0,
		costs: listing.costs ?? 0,
		cash_flow: cashFlow,
		caption: listing.monthlyDelta ? `About ${listing.monthlyDelta} after every bill.` : '',
		date: today.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
	};
}

/** The composer's draft → POST /api/v1/posts. */
export function toCreateRequest(draft, listingsById = {}) {
	let embed = null;
	if (draft.embed?.kind === 'property') {
		const listing = listingsById[draft.embed.listing.id] ?? draft.embed.listing;
		embed = { kind: 'property', property: listingToProperty(listing) };
	} else if (draft.embed?.kind === 'calculation') {
		embed = { kind: 'calculation', calculation: draft.embed.calculation };
	}
	return {
		category: draft.category,
		city_label: draft.cityLabel,
		sentiment: draft.sentiment,
		body: draft.body,
		embed,
		poll: draft.poll ? { options: draft.poll.options, duration_hours: draft.poll.hours } : null,
		thread: draft.thread
	};
}

// ---- reads ---------------------------------------------------------------------------

export async function listFeed({ category = 'all', limit = 30 } = {}) {
	const params = new URLSearchParams({ limit: String(limit) });
	if (category && category !== 'all') params.set('category', category);
	const data = await request('GET', `/posts?${params}`);
	return (data.posts ?? []).map(toPost);
}

export const sortOptions = [
	{ id: 'latest', label: 'Latest' },
	{ id: 'top', label: 'Top' },
	{ id: 'relevant', label: 'Relevant' },
	{ id: 'needs-eyes', label: 'Needs eyes' }
];

/** A deal someone posted that nobody has answered yet. */
const needsEyes = (p) => !!p.embed && !p.parentId && p.comments === 0;

const engagement = (p) => p.likes + p.bulls + p.bears + p.comments * 2 + p.reposts + p.shares;
const HOURS_MS = 3600000;
const RELEVANCE_AGE_OFFSET_HOURS = 2;
const RELEVANCE_DECAY = 1.5;

function relevance(p, now) {
	const hours = Math.max(0, (now - new Date(p.createdAt).getTime()) / HOURS_MS);
	return (engagement(p) + 1) / Math.pow(hours + RELEVANCE_AGE_OFFSET_HOURS, RELEVANCE_DECAY);
}

export function sortPosts(posts, sort, now = Date.now()) {
	const byDate = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);
	if (sort === 'needs-eyes') return posts.filter(needsEyes).sort(byDate);
	const rank = {
		latest: byDate,
		top: (a, b) => engagement(b) - engagement(a) || byDate(a, b),
		relevant: (a, b) => relevance(b, now) - relevance(a, now)
	}[sort];
	return rank ? [...posts].sort(rank) : posts;
}

const TOP_POST_POOL = 40;

export function topPosts(posts, count = 4) {
	const score = (p) => p.likes + p.bulls + p.bears + p.comments * 2;
	return posts
		.filter((p) => !p.parentId && !p.articleId && p.body)
		.sort((a, b) => score(b) - score(a))
		.slice(0, count);
}

export async function listTopPosts(count = 4) {
	try {
		return topPosts(await listFeed({ limit: TOP_POST_POOL }), count);
	} catch {
		return [];
	}
}

export async function getPost(id) {
	const data = await request('GET', `/posts/${encodeURIComponent(id)}`);
	return toPost(data.post);
}

export async function listReplies(postId) {
	const data = await request('GET', `/posts/${encodeURIComponent(postId)}/replies`);
	return (data.replies ?? []).map(toPost);
}

/**
 * GET /api/v1/articles/{slug}/replies: a page of the takes on a story (canvas N3b). `sort` is
 * 'top' (by engagement) or 'latest' (newest first); `offset` pages for "Show more replies".
 */
export async function listArticleReplies(slug, { sort = 'top', limit = 20, offset = 0 } = {}) {
	const params = new URLSearchParams({ sort, limit: String(limit), offset: String(offset) });
	const data = await request('GET', `/articles/${encodeURIComponent(slug)}/replies?${params}`);
	return { replies: (data.replies ?? []).map(toPost), hasMore: !!data.has_more };
}

export async function listEpisodeReplies(episodeId, { sort = 'top', limit = 20, offset = 0 } = {}) {
	const params = new URLSearchParams({ sort, limit: String(limit), offset: String(offset) });
	const data = await request('GET', `/episodes/${encodeURIComponent(episodeId)}/replies?${params}`);
	return { replies: (data.replies ?? []).map(toPost), hasMore: !!data.has_more };
}

export async function getProfile() {
	try {
		const data = await request('GET', '/me/profile');
		me.handle = data.profile?.handle ?? '';
		me.avatarUrl = data.profile?.avatar_url ?? '';
		return data.profile;
	} catch (err) {
		if (err instanceof ForumError && err.status === 404) return null;
		throw err;
	}
}

// ---- writes --------------------------------------------------------------------------

export async function saveProfile({ handle, avatarUrl = '', ...details }) {
	const body = { handle, avatar_url: avatarUrl };
	if (details.displayName !== undefined) body.display_name = details.displayName;
	if (details.bio !== undefined) body.bio = details.bio;
	if (details.location !== undefined) body.location = details.location;
	for (const { id } of SOCIAL_NETWORKS) {
		if (details[id] !== undefined) body[id] = details[id];
	}
	const data = await request('PUT', '/me/profile', body);
	me.handle = data.profile?.handle ?? me.handle;
	me.avatarUrl = data.profile?.avatar_url ?? me.avatarUrl;
	return data.profile;
}

export const accountPhoto = (user) => (user?.hasImage ? user.imageUrl : '');

export const myAvatar = (user) => me.avatarUrl || accountPhoto(user);

export const myAvatarSeed = (user) => me.handle || user?.id || '';

export async function adoptAccountPhoto(user) {
	const photo = accountPhoto(user);
	if (!photo) return null;
	const profile = await getProfile();
	if (!profile || profile.avatar_url) return profile;
	return saveProfile({ handle: profile.handle, avatarUrl: photo });
}

export const PROFILE_LIMITS = {
	displayName: 50,
	bio: 160,
	location: 40,
	social: SOCIAL_LINK_LIMIT
};
export const POST_BODY_LIMIT = 2000;

export function postKind(post) {
	if (post?.parentId) return 'reply';
	return post?.articleId ? 'comment' : 'post';
}

export async function createPost(body) {
	return toPost((await request('POST', '/posts', body)).post);
}

export async function editPost(id, { body, sentiment }) {
	return toPost(
		(await request('PATCH', `/posts/${encodeURIComponent(id)}`, { body, sentiment })).post
	);
}

export async function deletePost(id) {
	await request('DELETE', `/posts/${encodeURIComponent(id)}`);
}

export async function reply(id, body) {
	return toPost((await request('POST', `/posts/${encodeURIComponent(id)}/replies`, { body })).post);
}

/** POST /api/v1/articles/{slug}/replies: a new take on a published story. */
export async function replyToArticle(slug, body) {
	return toPost(
		(await request('POST', `/articles/${encodeURIComponent(slug)}/replies`, { body })).post
	);
}

export async function replyToEpisode(episodeId, body) {
	return toPost(
		(await request('POST', `/episodes/${encodeURIComponent(episodeId)}/replies`, { body })).post
	);
}

export async function setReaction(id, kind) {
	const path = `/posts/${encodeURIComponent(id)}/reaction`;
	const data = kind ? await request('PUT', path, { kind }) : await request('DELETE', path);
	return toPost(data.post);
}

export async function setRepost(id, on) {
	const data = await request(on ? 'PUT' : 'DELETE', `/posts/${encodeURIComponent(id)}/repost`);
	return toPost(data.post);
}

const viewed = new Set();

export async function recordView(id) {
	if (viewed.has(id)) return;
	viewed.add(id);
	try {
		await request('POST', `/posts/${encodeURIComponent(id)}/view`, undefined, { auth: false });
	} catch {
		viewed.delete(id);
	}
}

export async function share(id) {
	return toPost((await request('POST', `/posts/${encodeURIComponent(id)}/share`)).post);
}

export async function vote(pollId, optionId) {
	await request('PUT', `/polls/${encodeURIComponent(pollId)}/vote`, { option_id: optionId });
}

export async function unvote(pollId) {
	await request('DELETE', `/polls/${encodeURIComponent(pollId)}/vote`);
}

// ---- optimistic updates --------------------------------------------------------------
// Pure functions: each returns a new post with the interaction applied, so the screen can
// show it at once and roll back to the old value if the server says no.

export function withReaction(post, kind) {
	const counts = { like: post.likes, bull: post.bulls, bear: post.bears };
	if (post.myReaction) counts[post.myReaction] = Math.max(0, counts[post.myReaction] - 1);
	if (kind) counts[kind] += 1;
	return { ...post, likes: counts.like, bulls: counts.bull, bears: counts.bear, myReaction: kind };
}

export function withRepost(post, on) {
	if (post.reposted === on) return post;
	return { ...post, reposted: on, reposts: Math.max(0, post.reposts + (on ? 1 : -1)) };
}

export function withVote(post, optionId) {
	if (!post.poll) return post;
	const previous = post.poll.myVote;
	const options = post.poll.options.map((o) => ({
		...o,
		votes: o.votes - (o.id === previous ? 1 : 0) + (o.id === optionId ? 1 : 0)
	}));
	return { ...post, poll: { ...post.poll, myVote: optionId, options } };
}

/**
 * The member's forum profile. The server assigns a unique handle from their verified email the
 * first time it's asked (ENG-708), so this always returns one for a signed-in member. They can
 * rename it in Settings. Throws a ForumError the screen can show.
 */
export async function ensureProfile() {
	const profile = await getProfile();
	if (!profile) throw new ForumError('Couldn’t load your profile. Try again.', 404);
	return profile;
}

/** PUT /api/v1/me/profile with a new handle, keeping the avatar. 409: someone has it. */
export async function changeHandle(handle, avatarUrl = '') {
	return saveProfile({ handle: handle.trim().replace(/^@/, '').toLowerCase(), avatarUrl });
}

/** The same rule as the server: 2–30 lowercase letters, digits or underscores. */
export const HANDLE_PATTERN = /^[a-z0-9_]{2,30}$/;

// ---- public profiles -----------------------------------------------------------------

/** "Joined Nov 2026". */
export const joinedLabel = (iso) =>
	`Joined ${new Date(iso).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}`;

export const PROFILE_TABS = [
	{ id: 'posts', label: 'Posts' },
	{ id: 'replies', label: 'Replies' },
	{ id: 'articles', label: 'Articles' },
	{ id: 'doors', label: 'Doors' }
];

export async function getPublicProfile(handle, { limit = 30, tab = 'posts' } = {}) {
	try {
		const params = new URLSearchParams({ limit: String(limit), tab });
		const data = await request('GET', `/profiles/${encodeURIComponent(handle)}?${params}`);
		return {
			profile: {
				handle: data.profile.handle,
				avatarSrc: data.profile.avatar_url,
				displayName: data.profile.display_name ?? '',
				bio: data.profile.bio ?? '',
				location: data.profile.location ?? '',
				instagram: data.profile.instagram ?? '',
				linkedin: data.profile.linkedin ?? '',
				x: data.profile.x ?? '',
				youtube: data.profile.youtube ?? '',
				website: data.profile.website ?? '',
				joinedAt: data.profile.joined_at,
				posts: data.profile.posts,
				followers: data.profile.followers ?? 0,
				following: data.profile.following ?? 0,
				isFollowing: !!data.profile.is_following
			},
			posts: (data.posts ?? []).map(toPost)
		};
	} catch (err) {
		if (err instanceof ForumError && err.status === 404) return null;
		throw err;
	}
}

// ---- reports (server: docs/server-todo.md "Reports and moderation") ----------------------

export const REPORT_REASONS = [
	{
		id: 'pitch',
		icon: 'block',
		title: 'Pitching or selling',
		subtitle: 'Courses, coaching, outside offers, DMs'
	},
	{ id: 'spam', icon: 'hide', title: 'Spam or scam', subtitle: 'Links, repeats, fake deals' },
	{
		id: 'harassment',
		icon: 'mute',
		title: 'Harassment or hate',
		subtitle: 'Attacks a person or group'
	},
	{
		id: 'privacy',
		icon: 'lock',
		title: 'Private details',
		subtitle: 'A tenant’s name or contact details'
	},
	{ id: 'other', icon: 'help', title: 'Something else', subtitle: 'Tell us in a note' }
];

/** POST /api/v1/reports: flag a post, reply or profile for the moderators. */
export async function report({ kind, id, reason, note = '' }) {
	await request('POST', '/reports', { target_kind: kind, target_id: id, reason, note });
}

// ---- notifications (server: docs/server-todo.md "Notifications") ---------------------------

/** GET /api/v1/me/notifications: newest first. */
export async function listNotifications({ limit = 50 } = {}) {
	const data = await request('GET', `/me/notifications?limit=${limit}`);
	return (data.notifications ?? []).map((n) => ({
		id: n.id,
		kind: n.kind,
		actorHandle: n.actor_handle ?? '',
		actorAvatar: n.actor_avatar_url ?? '',
		text: n.text ?? '',
		href: n.href ?? '',
		read: !!n.read,
		createdAt: n.created_at
	}));
}

/** POST /api/v1/me/notifications/read: mark everything read. */
export async function markNotificationsRead() {
	await request('POST', '/me/notifications/read');
}

export const toPerson = (p) => ({
	handle: p.handle,
	avatarSrc: p.avatar_url ?? '',
	displayName: p.display_name ?? '',
	bio: p.bio ?? '',
	followers: p.followers ?? 0,
	following: p.following ?? 0,
	isFollowing: !!p.is_following,
	role: p.role ?? '',
	market: p.market ?? ''
});

async function listPeople(
	path,
	{ query = '', role = '', market = '', limit = 20, offset = 0 } = {}
) {
	const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
	if (query) params.set('q', query);
	if (role) params.set('role', role);
	if (market) params.set('market', market);
	const data = await request('GET', `${path}?${params}`);
	return { people: (data.people ?? []).map(toPerson), hasMore: !!data.has_more };
}

export const searchPeople = (query, options = {}) => listPeople('/people', { ...options, query });

export const listFollowers = (handle, options) =>
	listPeople(`/profiles/${encodeURIComponent(handle)}/followers`, options);

export const listFollowing = (handle, options) =>
	listPeople(`/profiles/${encodeURIComponent(handle)}/following`, options);

export async function setFollow(handle, on) {
	const data = await request(
		on ? 'PUT' : 'DELETE',
		`/profiles/${encodeURIComponent(handle)}/follow`
	);
	return { following: !!data.following, followers: data.followers ?? 0 };
}
