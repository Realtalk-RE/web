<script>
	import Seo from '#lib/Seo.svelte';
	import Calculator from '#lib/components/Calculator/Calculator.svelte';
	import { signInHref } from '#lib/auth';
	import Paywall from '#lib/components/Paywall/Paywall.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import { findCalculator } from '#lib/calculators/index.js';
	import { goto } from '$app/navigation';
	import { openPlans } from '#lib/membership/plans.svelte.js';
	import { page } from '$app/state';
	import { useClerkContext } from 'svelte-clerk';
	import { readIntent, pitchFor } from '#lib/intent.js';
	import { userPlace } from '#lib/place.svelte.js';
	import { loadMembershipPrices } from '#lib/membershipPrices.js';
	import { usePlusOffer } from '#lib/plusOffer.svelte.js';
	import * as forums from '#lib/forums/api.js';
	import Button from '#lib/components/Button/Button.svelte';
	import {
		withOptions,
		canSubTo,
		canAddAdu,
		aduAfterKey,
		canAddBedroom,
		bedroomAfterKey,
		BEDROOM_KEYS,
		bedroomRaisesBeds,
		withUnitRents,
		unitCountFor,
		splitRent,
		subToDownPercent,
		SUB_TO_KEYS,
		ADU_KEYS
	} from '#lib/calculators/options.js';

	import HelpPrompt from '../HelpPrompt.svelte';
	import LoanOfficerAd from '../LoanOfficerAd.svelte';
	import {
		LOAN_KEYS,
		PM_CALCULATORS,
		CPA_CALCULATORS,
		cpa,
		propertyManager,
		BETTER_GUESTS_CALCULATORS,
		betterGuests,
		podcastFor
	} from '#lib/calculators/helpLinks.js';

	import { fetchHudRent, HUD_FILLS, HUD_KEYS, rentFor } from '#lib/calculators/hudRent.js';
	import { fetchLaborCost, LABOR_CALCULATORS } from '#lib/calculators/laborCost.js';
	import MakeItWork from '../MakeItWork.svelte';
	import { dealForEpisode } from '#lib/calculators/episodeDeals.js';
	import {
		calculationFor,
		forumFor,
		forumName,
		REVIEW_PROMPT,
		VERDICT_HOURS,
		VERDICT_OPTIONS
	} from '#lib/calculators/reviewDeal.js';
	import ReviewDeal from '../ReviewDeal.svelte';
	import { cityForValues } from '#lib/calculators/savedProperties.js';
	import DealCardButton from '../DealCardButton.svelte';
	import TodaysRate from '../TodaysRate.svelte';
	import { guideFor, guideHref } from '#lib/guides.js';
	import { currentPartner } from '#lib/calculators/partners.js';
	import { tryNextFor } from '#lib/calculators/tryNext.js';
	import { recordResult } from '#lib/calculators/pastResults.js';
	import { canMakeItWork, isEliteMember } from '#lib/calculators/makeItWork.js';
	import { onMount, tick, mount, unmount } from 'svelte';
	import AllFields from '../AllFields.svelte';
	import QuickCalc from '../QuickCalc.svelte';
	import TaxIncomeTypes from '../TaxIncomeTypes.svelte';
	import TaxPicture from '../TaxPicture.svelte';
	import { taxPicture, rentalFromProperties } from '#lib/calculators/taxes.js';
	import { listSaved } from '#lib/calculators/savedProperties.js';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';

	const MODE_KEY = 'rt-calculator-mode';
	const MODES = [
		{ id: 'one', label: 'One at a time' },
		{ id: 'all', label: 'All at once' }
	];
	let mode = $state('one');
	const all = $derived(mode === 'all');

	function setMode(next) {
		mode = next;
		try {
			localStorage.setItem(MODE_KEY, next);
		} catch {
			return;
		}
	}

	const tabProps = $state({
		label: 'How to answer',
		options: MODES,
		active: 'one',
		onchange: (next) => setMode(next)
	});

	$effect(() => {
		tabProps.active = mode;
	});

	$effect(() => {
		if (!stepping) return;
		void calculator.id;
		let host = null;
		let tabs = null;
		let live = true;
		tick().then(() => {
			const card = live && document.querySelector('.rt-calculator__stepping');
			if (!card) return;
			host = document.createElement('div');
			host.className = 'calculator__mode';
			card.before(host);
			tabs = mount(SegmentedControl, { target: host, props: tabProps });
		});
		return () => {
			live = false;
			if (tabs) unmount(tabs);
			host?.remove();
		};
	});

	const SKIP_LABEL = 'I don’t know, estimate it';
	let shownStep = -1;

	$effect(() => {
		if (!stepping || all) {
			shownStep = -1;
			return;
		}
		const at = step;
		const current = calculator.steps[at];
		let live = true;
		tick().then(() => {
			const card = live ? document.querySelector('.rt-calculator__stepping') : null;
			const question = card?.querySelector('.rt-calc-step__question');
			if (!question) return;
			let hint = card.querySelector('.calculator__step-hint');
			if (!hint) {
				hint = document.createElement('p');
				hint.className = 'calculator__step-hint';
			}
			if (question.nextElementSibling !== hint) question.after(hint);
			hint.textContent = current?.hint ?? '';
			hint.hidden = !current?.hint;
			const skip = [...card.querySelectorAll('.rt-calc-step__foot button')].find(
				(b) => b.dataset.skip || /estimate it/i.test(b.textContent)
			);
			if (skip) {
				skip.dataset.skip = 'yes';
				skip.textContent = current?.skipLabel ?? SKIP_LABEL;
			}
			const moved = shownStep !== -1 && shownStep !== at;
			shownStep = at;
			const field = card.querySelector('.rt-calc-step__field input, .rt-calc-step__field select');
			if (moved && field && document.activeElement !== field) field.focus({ preventScroll: true });
		});
		return () => {
			live = false;
		};
	});

	$effect(() => {
		if (stepping || gate) return;
		void runs;
		tick().then(() =>
			document
				.querySelector('.rt-calculator__rail')
				?.scrollIntoView({ behavior: 'smooth', block: 'start' })
		);
	});

	let autoRun = $state(false);

	$effect(() => {
		if (!autoRun) return;
		autoRun = false;
		tick().then(runAll);
	});

	const next = $derived(base ? tryNextFor(calculator, values) : null);
	// Opened from a podcast's "Run this deal" button.
	const episodeId = $derived(
		page.url.searchParams.get('from') === 'episode' ? page.url.searchParams.get('ep') : ''
	);
	const episode = $derived(episodeId ? dealForEpisode(episodeId) : null);
	// An agent or lender who sent this link (?partner=), kept for the visit.
	const partner = $derived(currentPartner(page.url));

	async function runAll() {
		step = calculator.steps.length - 1;
		await tick();
		const card = document.querySelector('.rt-calculator__stepping');
		const buttons = [...(card?.querySelectorAll('button') ?? [])];
		const run = buttons.find((b) => /run my numbers/i.test(b.textContent) && !b.disabled);
		const skip = buttons.find((b) => /estimate it/i.test(b.textContent));
		(run ?? skip)?.click();
	}

	let elite = $state(false);
	onMount(() => {
		elite = isEliteMember();
		try {
			if (localStorage.getItem(MODE_KEY) === 'all') mode = 'all';
		} catch {
			mode = 'one';
		}
	});

	let { data } = $props();

	let hud = $state(null);
	let hudFilled = {};
	const hudZip = $derived(/^\d{5}$/.test(values.zip ?? '') ? values.zip : '');
	const showHud = $derived(
		stepping && !!HUD_FILLS[base?.id] && !!hudZip && (all || HUD_KEYS.includes(currentKey))
	);

	let labor = $state(null);
	let laborFilled = '';
	const showLabor = $derived(
		stepping &&
			LABOR_CALCULATORS.has(base?.id) &&
			!!hudZip &&
			(all || currentKey === 'zip' || currentKey === 'labor')
	);

	$effect(() => {
		if (!LABOR_CALCULATORS.has(base?.id) || !hudZip) return;
		const zip = hudZip;
		let live = true;
		fetchLaborCost(zip).then((found) => {
			if (!live) return;
			labor = found ? { ...found, zip } : { zip, missing: true };
			if (!found) return;
			const now = values.labor;
			const ours = now === '' || now == null || now === laborFilled;
			const next = String(found.index);
			if (!ours || now === next) return;
			laborFilled = next;
			values = { ...values, labor: next };
		});
		return () => {
			live = false;
		};
	});

	$effect(() => {
		const fill = HUD_FILLS[base?.id];
		const zip = hudZip;
		const beds = values.beds;
		if (!fill || !zip || beds === '' || beds == null) return;
		let live = true;
		fetchHudRent(zip).then((found) => {
			if (!live) return;
			hud = found ? { ...found, zip } : { zip, missing: true };
			if (!found) return;
			const patch = {};
			for (const [k, v] of Object.entries(fill(found.rents, beds))) {
				const now = values[k];
				const ours = now === '' || now == null || now === hudFilled[k];
				if (ours && String(v) !== now) patch[k] = String(v);
			}
			if (!Object.keys(patch).length) return;
			hudFilled = { ...hudFilled, ...patch };
			values = { ...values, ...patch };
		});
		return () => {
			live = false;
		};
	});

	const base = $derived(findCalculator(data.id));
	let subTo = $state(false);
	let adu = $state(false);
	let bedroom = $state(false);
	const calculator = $derived.by(() => {
		const c = withUnitRents(withOptions(base, { subTo, adu, bedroom }), values.units);
		return c.stepsFor ? { ...c, steps: c.stepsFor(values) } : c;
	});

	$effect(() => {
		const last = calculator.steps.length - 1;
		if (step > last) step = Math.max(0, last);
	});

	let saved = $state([]);
	onMount(() => {
		saved = listSaved();
	});
	// A calculator with a `picker` (Income taxes' "What do you have?", Rehab's "What's in the
	// rehab?") gets a row of buttons above its questions; what's picked decides what's asked.
	const picker = $derived(base?.picker ?? null);
	const hasTypes = $derived(!!picker);
	const isTaxes = $derived(base?.id === 'taxes');
	const rentalFill = $derived(isTaxes ? rentalFromProperties(saved) : null);

	function toggleType(id) {
		if (!picker) return;
		const now = picker.selected(values);
		const next = picker.toggle
			? picker.toggle(now, id)
			: now.includes(id)
				? now.filter((t) => t !== id)
				: [...now, id];
		const ordered = picker.types.map((t) => t.id).filter((t) => next.includes(t));
		values = { ...values, [picker.key]: ordered.join(',') };
	}

	function fillRentals() {
		if (!rentalFill) return;
		values = {
			...values,
			rentalResult: rentalFill.net < 0 ? 'lost' : 'made',
			rentalAmount: String(Math.abs(rentalFill.net))
		};
	}

	const typeProps = $state({
		types: [],
		title: '',
		note: '',
		selected: [],
		rentalFill: null,
		ontoggle: (id) => toggleType(id),
		onfill: () => fillRentals()
	});

	$effect(() => {
		typeProps.types = picker?.types ?? [];
		typeProps.title = picker?.title ?? '';
		typeProps.note = picker?.note ?? '';
		typeProps.selected = picker ? picker.selected(values) : [];
		typeProps.rentalFill = rentalFill;
	});

	$effect(() => {
		if (!stepping || !hasTypes) return;
		void calculator.id;
		let host = null;
		let picker = null;
		let live = true;
		tick().then(() => {
			const card = live && document.querySelector('.rt-calculator__stepping');
			if (!card) return;
			host = document.createElement('div');
			host.className = 'calculator__types';
			card.before(host);
			picker = mount(TaxIncomeTypes, { target: host, props: typeProps });
		});
		return () => {
			live = false;
			if (picker) unmount(picker);
			host?.remove();
		};
	});
	const currentKey = $derived(calculator.steps[step]?.key);
	const showSubTo = $derived(
		stepping && canSubTo(base) && (all || SUB_TO_KEYS.includes(currentKey))
	);
	const showLoanHelp = $derived(calculator.steps.some((s) => LOAN_KEYS.includes(s.key)));
	const showPmHelp = $derived(PM_CALCULATORS.has(base?.id));
	const showCpaHelp = $derived(CPA_CALCULATORS.has(base?.id) && !!cpa.href);
	const showGuests = $derived(BETTER_GUESTS_CALCULATORS.has(base?.id) && !!betterGuests.href);
	const podcast = $derived(base ? podcastFor(base.id) : null);

	$effect(() => {
		if (!showCpaHelp) return;
		void calculator.id;
		let host = null;
		let prompt = null;
		let live = true;
		tick().then(() => {
			const subject = live && document.querySelector('.rt-calculator__subject');
			if (!subject) return;
			host = document.createElement('div');
			host.className = 'calculator__top-help';
			subject.after(host);
			prompt = mount(HelpPrompt, { target: host, props: cpa });
		});
		return () => {
			live = false;
			if (prompt) unmount(prompt);
			host?.remove();
		};
	});
	const showBedroom = $derived(
		stepping &&
			canAddBedroom(base) &&
			(all || currentKey === bedroomAfterKey(base) || BEDROOM_KEYS.includes(currentKey))
	);
	const boosters = $derived(
		[
			canSubTo(base) && {
				id: 'subTo',
				on: subTo,
				add: 'Sub to',
				remove: 'Use a regular loan',
				why: 'Take over the seller’s loan at their lower rate.',
				first: 'subDown'
			},
			canAddAdu(base) && {
				id: 'adu',
				on: adu,
				add: 'Add an ADU',
				remove: 'Remove the ADU',
				why: 'Rent out a backyard cottage, garage or basement unit too.',
				first: 'aduRent'
			},
			canAddBedroom(base) && {
				id: 'bedroom',
				on: bedroom,
				add: 'Add a bedroom',
				remove: 'Remove the bedroom',
				why: bedroomRaisesBeds(base)
					? 'HUD pays more rent for every bedroom.'
					: 'One more bedroom can mean more rent.',
				first: 'bedCost'
			}
		].filter(Boolean)
	);

	async function boost(b) {
		if (b.id === 'subTo') subTo = !subTo;
		else if (b.id === 'adu') adu = !adu;
		else toggleBedroom();
		if (b.on) return;
		await tick();
		const keys = b.id === 'bedroom' && !bedroomRaisesBeds(base) ? ['bedRent'] : [b.first];
		const at = calculator.steps.findIndex((x) => keys.includes(x.key));
		step = at === -1 ? 0 : at;
		stepping = true;
		await tick();
		document
			.querySelector(all ? '.calculator__all' : '.rt-calculator__stepping')
			?.scrollIntoView({ behavior: 'smooth', block: 'center' });
	}

	function toggleBedroom() {
		const next = !bedroom;
		if (bedroomRaisesBeds(base)) {
			const beds = Number(values.beds) || 0;
			const newBeds = Math.max(0, beds + (next ? 1 : -1));
			const patch = { beds: String(newBeds) };
			if (hud?.rents) {
				const was = rentFor(hud.rents, beds);
				const now = rentFor(hud.rents, newBeds);
				const fmr = Number(values.fmr) || 0;
				patch.fmr = String(!fmr || fmr === was ? now : fmr + now - was);
				patch.bedRent = next ? String(now - was) : '';
				hudFilled = { ...hudFilled, fmr: patch.fmr };
			}
			values = { ...values, ...patch };
		}
		bedroom = next;
	}

	const showAdu = $derived(
		stepping &&
			canAddAdu(base) &&
			(all ||
				currentKey === aduAfterKey(base) ||
				(aduAfterKey(base) === 'rent' && /^unitRent\d$/.test(currentKey ?? '')) ||
				ADU_KEYS.includes(currentKey))
	);

	$effect(() => {
		if (!subTo) return;
		const down = subToDownPercent(values);
		if (down && values.down !== down) values = { ...values, down };
	});
	const blank = (c) => Object.fromEntries(c.steps.map((s) => [s.key, s.default ?? '']));

	let stepping = $state(true);
	const quick = $derived(calculator.id === 'cash-flow' && !gate);
	let step = $state(0);
	let values = $state({});
	let runs = $state(0);
	let helping = $state(false);
	let answers = $state([]);
	let gate = $state(null);
	const intent = $derived(gate ? readIntent() : null);
	const locateLabel = $derived(
		intent || userPlace.place || userPlace.status === 'denied'
			? ''
			: userPlace.status === 'asking'
				? 'Finding your town…'
				: 'Use my location for local picks'
	);
	let prices = $state(null);

	$effect(() => {
		if (gate && !prices)
			loadMembershipPrices().then(
				(p) => (prices = p),
				() => {}
			);
		if (gate) offer.load();
	});

	const ctx = useClerkContext();
	const offer = usePlusOffer(() => !!ctx.auth.userId);

	async function postReceipt(note) {
		if (!ctx.auth.userId) {
			goto(signInHref());
			return false;
		}
		await forums.ensureProfile();
		const draft = {
			category: forumFor(calculator.id),
			body: note.trim() || `Review my deal: ran it through ${calculator.name}. ${REVIEW_PROMPT}`,
			sentiment: '',
			cityLabel: cityForValues(values),
			embed: { kind: 'calculation', calculation: calculationFor(calculator, values) }
		};
		try {
			await forums.createPost(
				forums.toCreateRequest({
					...draft,
					poll: { options: VERDICT_OPTIONS, hours: VERDICT_HOURS }
				})
			);
		} catch (err) {
			if (err.status !== 400 && err.status !== 422) throw err;
			await forums.createPost(forums.toCreateRequest(draft));
		}
		return true;
	}

	// Every calculator is free to run, as often as you like (no monthly limit). What a free
	// account adds is keeping things: saved properties and past results.
	async function meterRun() {
		gate = null;
		recordResult(calculator, values);
		return true;
	}

	// Numbers from the address, plus a choice's answer when it's one of its options and a
	// picker's list when every item is one of its types (so a past result reopens as it ran).
	const fromUrl = (s, v) =>
		/^\d+(\.\d+)?$/.test(v) || (s.options?.some((o) => o.value === v) ?? false);
	const prefill = (c) => {
		const found = Object.fromEntries(
			c.steps
				.map((s) => [s.key, page.url.searchParams.get(s.key)])
				.filter(
					([key, v]) =>
						v &&
						fromUrl(
							c.steps.find((s) => s.key === key),
							v
						)
				)
		);
		const picked = c.picker && page.url.searchParams.get(c.picker.key);
		const ids = new Set(c.picker?.types.map((t) => t.id) ?? []);
		if (picked && picked.split(',').every((id) => ids.has(id))) found[c.picker.key] = picked;
		return found;
	};

	const firstOpen = (c, filled) => {
		if (page.url.searchParams.get('from') !== 'property') return 0;
		const open = c.steps.findIndex((s) => !s.canSkip && !s.options && !(s.key in filled));
		return open === -1 ? c.steps.length - 1 : open;
	};

	$effect.pre(() => {
		const plain = prefill(base);
		const count = unitCountFor(base, plain.units);
		const rent = page.url.searchParams.get('rent');
		const opened = withUnitRents(base, plain.units);
		const filled = {
			...prefill(opened),
			...(count && rent && /^\d+(\.\d+)?$/.test(rent) ? splitRent(rent, count) : {})
		};
		// A past result (from=result) or a podcast's deal (from=episode) reruns as it was,
		// blanks estimated the same way.
		autoRun =
			['result', 'episode'].includes(page.url.searchParams.get('from')) ||
			(page.url.searchParams.get('from') === 'property' &&
				opened.steps.every((s) => s.canSkip || s.options || s.key in filled));
		subTo = false;
		adu = false;
		bedroom = false;
		values = { ...blank(opened), ...filled };
		stepping = true;
		step = firstOpen(opened, filled);
		runs = 0;
		helping = false;
		answers = [];
		gate = null;
		hud = null;
		hudFilled = {};
		labor = null;
		laborFilled = '';
	});
</script>

<Seo
	title="{calculator.name} calculator"
	description={`Run the numbers with the free ${calculator.name} calculator. Every number shows its source.`}
/>

<div class="calculator" class:calculator--all={all && stepping}>
	{#if quick}
		<QuickCalc {calculator} bind:values forumName={forumName(calculator.id)} onpost={postReceipt} />
	{:else}
		{#key calculator.id}
			<Calculator
				{calculator}
				section="Analyze"
				sectionHref="/analyze"
				name={calculator.name}
				title={calculator.title}
				source={calculator.source}
				bind:stepping
				bind:step
				bind:values
				bind:runs
				bind:helping
				bind:answers
				onrun={meterRun}
				onpost={postReceipt}
				forumName={forumName(calculator.id)}
				sourcesHref="/trust"
				locked={!!gate}
			>
				{#snippet upsell()}
					<Paywall
						progress={{ used: gate.used, limit: gate.limit, noun: 'deal checks' }}
						title={pitchFor(intent, 'See every line behind your number', userPlace.place)}
						{locateLabel}
						onlocate={() => userPlace.request()}
						note="Plus shows every cost behind your number and checks every deal after this one."
						benefits={offer.benefits}
						plans={offer.plans}
						busy={offer.busy}
						terms={offer.terms}
						ctaLabel="See RealTalk Plus"
						links={gate.signedIn
							? []
							: [{ label: 'Sign in', href: signInHref(`${page.url.pathname}${page.url.search}`) }]}
						oncta={() => openPlans()}
						oncheckout={offer.checkout}
					/>
				{/snippet}
			</Calculator>
		{/key}
	{/if}
	{#if !gate && !quick}
		{#key calculator.id}
			<TodaysRate {calculator} bind:values />
		{/key}
	{/if}
	{#if all && stepping && !gate}
		<div class="calculator__all">
			<AllFields {calculator} bind:values onrun={runAll} />
		</div>
	{/if}
	{#if !stepping && !gate && isTaxes}
		<TaxPicture picture={taxPicture(values)} />
	{/if}
	{#if !stepping && !gate && hasTypes}
		<div class="calculator__all">
			<TaxIncomeTypes {...typeProps} />
		</div>
	{/if}
	{#if episode && !stepping}
		<p class="calculator__episode">
			<Icon name="podcasts" size={18} />
			<span>
				<b>From {episode.show}: {episode.title}.</b> These are the numbers from the show. Change any
				box below to make it your deal.
				<a href="/podcasts/{episodeId}">Back to the episode</a>
			</span>
		</p>
	{/if}
	{#if partner && !stepping}
		<aside class="calculator__partner" aria-label="Shared by {partner.name}">
			{#if partner.logo}<img src={partner.logo} alt={partner.name} />{/if}
			<span>
				<b>Shared with you by {partner.name}</b>
				{partner.role} · {partner.note}
			</span>
			<Button variant="tint" size="compact" href={partner.href} target="_blank" rel="noopener">
				{partner.label}
			</Button>
		</aside>
	{/if}
	{#if !stepping && !gate && canMakeItWork(base)}
		{#key calculator.id}
			<MakeItWork {calculator} bind:values {elite} />
		{/key}
	{/if}
	{#if showLoanHelp && !gate && !stepping && !quick}
		<div class="calculator__loan calculator__loan--result">
			<LoanOfficerAd {values} />
		</div>
	{/if}
	{#if !stepping && !gate}
		<ReviewDeal forum={forumName(calculator.id)} onpost={postReceipt} />
		<DealCardButton {calculator} {values} />
		{@const guide = guideFor(calculator.id)}
		{#if guide}
			<HelpPrompt
				icon="book"
				question="Free guide: {guide.title}"
				note={guide.note}
				label={guideHref(guide) ? 'Download the free PDF' : 'See free guides'}
				href={guideHref(guide) || '/guides'}
			/>
		{/if}
	{/if}
	{#if !stepping && !gate}
		<div class="calculator__all">
			<AllFields {calculator} bind:values live />
		</div>
	{/if}
	{#if !stepping && !gate && next?.links.length}
		<section class="calculator__boost" aria-labelledby="next-title">
			<h2 id="next-title">{next.label}</h2>
			<ul>
				{#each next.links as link (link.id)}
					<li>
						<Button variant="tint" size="compact" href={link.href}>{link.name}</Button>
						<span>{link.why}</span>
					</li>
				{/each}
			</ul>
		</section>
	{/if}
	{#if showSubTo || showAdu || showBedroom}
		<div class="calculator__options">
			{#if showSubTo}
				<Button variant="outline" size="compact" onclick={() => (subTo = !subTo)}>
					{subTo ? 'Use a regular loan' : 'Sub to'}
				</Button>
			{/if}
			{#if showAdu}
				<Button variant="outline" size="compact" onclick={() => (adu = !adu)}>
					{adu ? 'Remove the ADU' : 'Add an ADU'}
				</Button>
			{/if}
			{#if showBedroom}
				<Button variant="outline" size="compact" onclick={toggleBedroom}>
					{bedroom ? 'Remove the bedroom' : 'Add a bedroom'}
				</Button>
			{/if}
		</div>
	{/if}
	{#if !stepping && !gate && boosters.length}
		<section class="calculator__boost" aria-labelledby="boost-title">
			<h2 id="boost-title">Make this deal better</h2>
			<ul>
				{#each boosters as b (b.id)}
					<li>
						<Button variant={b.on ? 'outline' : 'tint'} size="compact" onclick={() => boost(b)}>
							{b.on ? b.remove : b.add}
						</Button>
						<span>{b.on ? 'In your numbers now.' : b.why}</span>
					</li>
				{/each}
			</ul>
		</section>
	{/if}
	{#if showHud && hud?.zip === hudZip}
		<p class="calculator__hud">
			{#if hud.missing}
				HUD has no fair market rent for {hud.zip}. Check your housing authority’s website.
			{:else}
				From HUD’s {hud.year} Small Area Fair Market Rents · {hud.area}
			{/if}
		</p>
	{/if}
	{#if showLabor && labor?.zip === hudZip}
		<p class="calculator__hud">
			{#if labor.missing}
				We don’t have contractor pay for {labor.zip} yet, so we use the national average.
			{:else}
				Contractor pay near {labor.zip} runs {labor.index}% of the national average · Bureau of
				Labor Statistics, May {labor.year} · {labor.area}
			{/if}
		</p>
	{/if}
	{#if showLoanHelp && !gate && (stepping || quick)}
		<div class="calculator__loan" class:calculator__loan--wide={quick}>
			<LoanOfficerAd {values} />
		</div>
	{/if}
	{#if showPmHelp || showCpaHelp || showGuests || podcast}
		<div class="calculator__help">
			{#if showCpaHelp}<HelpPrompt {...cpa} />{/if}
			{#if showPmHelp}<HelpPrompt {...propertyManager} />{/if}
			{#if showGuests}<HelpPrompt {...betterGuests} />{/if}
			{#if podcast}<HelpPrompt {...podcast} />{/if}
		</div>
	{/if}
	{#if calculator.disclaimer}
		<p class="calculator__disclaimer">{calculator.disclaimer}</p>
	{/if}
</div>

<style>
	:global(.calculator__mode) {
		display: flex;
		justify-content: center;
		margin-bottom: 0.75rem;
	}
	:global(.calculator__mode > *) {
		width: min(100%, 24rem);
	}
	:global(.calculator__mode .rt-segmented.rt-segmented) {
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1.5px var(--rt-ink);
	}
	:global(.calculator__mode .rt-segmented .rt-segmented__option.rt-segmented__option) {
		color: var(--rt-ink);
	}
	:global(.calculator__mode .rt-segmented .rt-segmented__option.rt-segmented__option--active) {
		background: var(--rt-ink);
		color: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
	}
	:global(.calculator__step-hint) {
		margin: -0.5rem 0 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	:global(.rt-calculator__rail) {
		scroll-margin-top: 5rem;
	}
	@media (hover: none) and (pointer: coarse) {
		:global(.rt-calc-step__hint) {
			display: none;
		}
	}
	.calculator--all :global(.rt-calculator__stepping) {
		display: none;
	}
	.calculator__all {
		max-width: 64rem;
		margin: 1rem auto 0;
	}
	.calculator__boost {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		max-width: 40rem;
		margin: 1.5rem auto 0;
		padding: 1.25rem;
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1.5px var(--rt-ink);
	}
	.calculator__boost h2 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink);
	}
	.calculator__boost ul {
		display: flex;
		flex-direction: column;
		gap: 0.625rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.calculator__boost li {
		display: grid;
		grid-template-columns: 11rem minmax(0, 1fr);
		align-items: center;
		gap: 0.75rem;
	}
	.calculator__boost li :global(.rt-button) {
		width: 100%;
	}
	.calculator__boost span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	.calculator__partner {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		max-width: 40rem;
		margin: 1.5rem auto 0;
		padding: 0.75rem 1rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.calculator__partner img {
		flex: none;
		width: 2.5rem;
		height: 2.5rem;
		object-fit: contain;
	}
	.calculator__partner span {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
	}
	.calculator__partner b {
		color: var(--rt-ink);
		font-weight: var(--rt-title-weight);
	}
	@media (max-width: 40rem) {
		.calculator__partner {
			flex-wrap: wrap;
		}
	}
	.calculator__episode {
		display: flex;
		gap: 0.5rem;
		max-width: 40rem;
		margin: 1.5rem auto 0;
		padding: 0.75rem 1rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: color-mix(in srgb, var(--rt-blue) 8%, var(--rt-paper));
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink);
	}
	.calculator__episode :global(svg) {
		flex: none;
		margin-top: 0.125rem;
		color: var(--rt-blue-text);
	}
	.calculator__episode a {
		color: var(--rt-blue-text);
		font-weight: var(--rt-title-weight);
	}
	.calculator__hud {
		max-width: 40rem;
		margin: 1rem auto 0;
		text-align: center;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	.calculator__disclaimer {
		max-width: 40rem;
		margin: 1.5rem auto 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	.calculator__help {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		max-width: 40rem;
		margin: 1rem auto 0;
	}
	.calculator {
		padding: var(--rt-space-6) var(--rt-gutter) var(--rt-space-8);
	}
	.calculator__loan {
		max-width: 76rem;
		margin: var(--rt-space-7) auto 0;
	}
	.calculator__loan--wide {
		max-width: none;
	}
	.calculator__loan--result {
		margin: var(--rt-space-6) auto;
	}
	.calculator__options {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
		margin-top: 1rem;
	}
	@media (max-width: 40rem) {
		.calculator {
			padding: var(--rt-space-5) var(--rt-space-4) var(--rt-space-7);
		}
	}
</style>
