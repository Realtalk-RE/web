<script>
	import { goto } from '$app/navigation';
	import { useClerkContext } from 'svelte-clerk';
	import { signInHref } from '#lib/auth';
	import ThreadComposer from '#lib/components/ThreadComposer/ThreadComposer.svelte';
	import { FORUMS, serverCategory } from '#lib/forums/channels.js';
	import {
		createListing,
		listListings,
		lookupProperty,
		uploadListingPhoto
	} from '#lib/listings/data.js';
	import { inferHomeMarket } from '#lib/intent.js';
	import { getDeal } from '#lib/vault/deals.js';
	import { dealCalculation, withoutDeal } from '#lib/forums/dealEmbed.js';
	import { sortPost } from '#lib/forums/sortPost.js';
	import { calculationPicks, propertyPicks } from '#lib/forums/composerPicks.js';
	import { listResults } from '#lib/calculators/pastResults.js';
	import { listSaved } from '#lib/calculators/savedProperties.js';
	import * as api from '#lib/forums/api.js';
	import { ROLES } from '#lib/member.js';
	import { me } from '#lib/forums/me.svelte.js';

	let { forum = '', onposted, onedited, oncancel } = $props();

	const PENDING_POST_KEY = 'rt-pending-post';

	const ctx = useClerkContext();
	const signedIn = $derived(!!ctx.auth?.userId);

	let profile = $state(null);
	let open = $state(false);
	let mode = $state('new');
	let body = $state('');
	let sentiment = $state('');
	let tools = $state([]);
	let editing = $state(null);
	let linkedDeal = $state('');
	let busy = $state(false);
	let error = $state('');
	let profileError = '';
	let listings = $state([]);
	let results = $state([]);
	let saved = $state([]);

	const TAG_LIMIT = 6;
	const REHAB_CALCULATOR = 'rehab';

	const category = $derived(forum || FORUMS[0]?.id || 'general');
	const listingsById = $derived(Object.fromEntries(listings.map((l) => [l.id, l])));
	const composerListings = $derived(
		listings.map((l) => ({
			id: l.id,
			title: l.title,
			specs: l.specs,
			price: l.price,
			originalPrice: l.originalPrice,
			caption: l.monthlyDelta ? `About ${l.monthlyDelta} after every bill.` : ''
		}))
	);

	$effect(() => {
		listListings().then((list) => (listings = list));
	});

	$effect(() => {
		if (ctx.auth?.userId && !profile) ensureProfile();
	});

	$effect(() => {
		if (!signedIn) return;
		try {
			const pending = sessionStorage.getItem(PENDING_POST_KEY);
			if (!pending) return;
			sessionStorage.removeItem(PENDING_POST_KEY);
			start({ body: pending });
		} catch {
			return;
		}
	});

	function stashPending(text) {
		try {
			sessionStorage.setItem(PENDING_POST_KEY, text);
		} catch {
			return;
		}
	}

	async function ensureProfile() {
		if (profile) return true;
		try {
			profile = await api.ensureProfile();
			return true;
		} catch (err) {
			profileError = err.status >= 500 ? 'Can’t reach RealTalk right now. Try again.' : err.message;
			return false;
		}
	}

	function calculatorOf(embed) {
		if (embed?.kind === 'before_after') return REHAB_CALCULATOR;
		return embed?.calculation?.calculator;
	}

	function signInFirst(text) {
		stashPending(text);
		goto(signInHref());
	}

	export function start({ body: startBody = '', tools: startTools = [], dealId = '' } = {}) {
		mode = 'new';
		body = startBody;
		tools = startTools;
		linkedDeal = dealId;
		sentiment = '';
		error = '';
		editing = null;
		results = listResults();
		saved = listSaved();
		open = true;
	}

	export async function quickPost(text) {
		if (!signedIn) {
			stashPending(text);
			goto(signInHref());
			return false;
		}
		if (!(await ensureProfile())) throw new Error('Couldn’t load your profile. Try again.');
		const created = await api.createPost({
			category: serverCategory(category, sortPost({ body: text })),
			city_label: inferHomeMarket()?.code ?? '',
			sentiment: '',
			body: text,
			embed: null,
			poll: null,
			thread: []
		});
		onposted?.(created);
		return true;
	}

	export function edit(post) {
		mode = 'edit';
		body = post.body;
		sentiment = post.sentiment;
		tools = [];
		error = '';
		editing = post;
		open = true;
	}

	async function createWithDeal(request, deal) {
		const full = dealCalculation(deal);
		const basic = dealCalculation({ ...deal, calc: null });
		const tries = [full, withoutDeal(full), withoutDeal(basic)];
		for (const [i, calculation] of tries.entries()) {
			try {
				return await api.createPost({ ...request, embed: { kind: 'calculation', calculation } });
			} catch (err) {
				if ((err.status !== 400 && err.status !== 422) || i === tries.length - 1) throw err;
			}
		}
	}

	async function submit(draft) {
		busy = true;
		error = '';
		try {
			if (mode === 'edit') {
				onedited?.(
					await api.editPost(editing.id, { body: draft.body, sentiment: draft.sentiment })
				);
			} else {
				if (!signedIn) {
					signInFirst(draft.body);
					return;
				}
				if (!(await ensureProfile())) throw new Error(profileError);
				const sent = api.toCreateRequest(draft, listingsById);
				const deal = linkedDeal && !sent.embed && !sent.poll ? getDeal(linkedDeal) : null;
				const attached = draft.embed?.listing;
				const request = {
					...sent,
					category: serverCategory(
						category,
						sortPost({
							...draft,
							listing: listingsById[attached?.id] ?? attached,
							calculator: deal?.calc?.id ?? calculatorOf(draft.embed)
						})
					)
				};
				const created = deal ? await createWithDeal(request, deal) : await api.createPost(request);
				onposted?.(created, linkedDeal);
			}
			open = false;
		} catch (err) {
			error = err.message;
		} finally {
			busy = false;
		}
	}

	async function peopleToTag(words) {
		const { people } = await api.searchPeople(words, { limit: TAG_LIMIT + 1 });
		return people
			.filter((person) => person.handle !== me.handle)
			.slice(0, TAG_LIMIT)
			.map((person) => ({
				handle: person.handle,
				name: person.displayName,
				avatarSrc: person.avatarSrc,
				note: ROLES.find((role) => role.id === person.role)?.title ?? ''
			}));
	}

	async function createProperty(fields) {
		if (!(await ensureProfile())) throw new Error(profileError);
		const listing = await createListing(fields);
		listings = [listing, ...listings];
		return {
			id: listing.id,
			title: listing.title,
			specs: listing.specs,
			price: listing.price,
			rent: listing.rent,
			image: listing.image,
			imageAlt: listing.imageAlt
		};
	}
</script>

<ThreadComposer
	bind:open
	{mode}
	avatarSrc={profile?.avatar_url || (ctx.user?.imageUrl ?? '')}
	handle={profile?.handle || me.handle || (ctx.user?.username ?? '')}
	cityLabel={mode === 'new' ? (inferHomeMarket()?.code ?? '') : ''}
	{body}
	{sentiment}
	listings={composerListings}
	calculationPicks={calculationPicks(results)}
	propertyPicks={propertyPicks(saved, listings)}
	lookupProperty={signedIn ? lookupProperty : undefined}
	createProperty={signedIn ? createProperty : undefined}
	uploadPropertyPhoto={signedIn ? uploadListingPhoto : undefined}
	{tools}
	{busy}
	{error}
	onsubmit={submit}
	{oncancel}
	onsignin={signInFirst}
	searchPeople={peopleToTag}
/>
