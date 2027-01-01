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

	import HelpPrompt from '#lib/HelpPrompt.svelte';
	import DealPrompt from '../DealPrompt.svelte';
	import { formatValue } from '#lib/components/Calculator/calculators.js';
	import { loanFor } from '#lib/calculators/loan.js';
	import { loanOfficer } from '#lib/calculators/helpLinks.js';
	import { backHref, dealFor } from '#lib/calculators/rehabReturn.js';
	import LoanOfficerAd from '../LoanOfficerAd.svelte';
	import HouseAd from '#lib/ads/HouseAd.svelte';
	import { SHORT_TERM_CALCULATOR } from '#lib/ads/house.js';
	import {
		LOAN_KEYS,
		PM_CALCULATORS,
		CPA_CALCULATORS,
		cpa,
		propertyManager,
		HOUSE_AD_CALCULATORS,
		podcastFor
	} from '#lib/calculators/helpLinks.js';

	import { fetchHudRent, HUD_FILLS, HUD_KEYS, rentFor } from '#lib/calculators/hudRent.js';
	import { fetchLaborCost, LABOR_CALCULATORS } from '#lib/calculators/laborCost.js';
	import FixDeal from '../FixDeal.svelte';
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
	import RehabBid from '../RehabBid.svelte';
	import RehabAdjust from '../RehabAdjust.svelte';
	import RehabAdjustButton from '../RehabAdjustButton.svelte';
	import { forgetSection, readChanges, writeChanges } from '#lib/calculators/rehabChanges.js';
	import { cityForValues } from '#lib/calculators/savedProperties.js';
	import DealCardButton from '../DealCardButton.svelte';
	import TodaysRate from '../TodaysRate.svelte';
	import { guideFor, guideHref } from '#lib/guides.js';
	import { currentPartner } from '#lib/calculators/partners.js';
	import { tryNextFor } from '#lib/calculators/tryNext.js';
	import { recordResult } from '#lib/calculators/pastResults.js';
	import { canMakeItWork, isEliteMember } from '#lib/calculators/makeItWork.js';
	import { onMount, tick, mount, unmount, untrack } from 'svelte';
	import AllFields from '../AllFields.svelte';
	import QuickCalc from '../QuickCalc.svelte';
	import EstimatorTabs from '#lib/estimators/EstimatorTabs.svelte';
	import SideTabs from '#lib/SideTabs.svelte';
	import { keepSuggestion } from '#lib/calculators/keepSuggestion.js';
	import { showsResultBar } from '#lib/calculators/resultBar.js';
	import { marketRates } from '#lib/calculators/marketLookup.js';
	import { roundGuess } from '#lib/calculators/marketRates.js';
	import DealStepBar from '../DealStepBar.svelte';
	import RehabSources from '../RehabSources.svelte';
	import AddToFunnel from '../AddToFunnel.svelte';
	import RehabFinish from '../RehabFinish.svelte';
	import DealNext from '../DealNext.svelte';
	import TaxIncomeTypes from '../TaxIncomeTypes.svelte';
	import TaxPicture from '../TaxPicture.svelte';
	import { taxPicture, rentalFromProperties } from '#lib/calculators/taxes.js';
	import { listSaved } from '#lib/calculators/savedProperties.js';
	import RelatedLinks from '#lib/components/RelatedLinks/RelatedLinks.svelte';
	import { relatedLinks } from '#lib/related.js';

	const SKIP_LABEL = 'I don’t know, estimate it';
	let shownStep = -1;

	$effect(() => {
		if (!stepping) {
			shownStep = -1;
			return;
		}
		const at = step;
		const current = calculator.steps[at];
		let live = true;
		tick().then(() => {
			const card = live ? document.querySelector('.rt-calculator__stepping') : null;
			if (!card?.querySelector('.rt-calc-step__question')) return;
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
		if (!stepping || quick) return;
		const current = calculator.steps[step];
		const typed = !['', undefined, null].includes(values[current?.key]);
		const kept = keepSuggestion(calculator, current, values);
		const undo = new AbortController();
		tick().then(() => {
			const card = undo.signal.aborted ? null : document.querySelector('.rt-calculator__stepping');
			const next = card?.querySelector('.rt-calc-step__row .rt-button');
			if (!next) return;
			next.disabled = !typed && !kept;
			if (!kept) return;
			const keep = async (event) => {
				event.preventDefault();
				event.stopPropagation();
				undo.abort();
				if (kept.skip) {
					card.querySelector('.rt-calc-step__foot .rt-button--tint')?.click();
					return;
				}
				values = { ...values, [current.key]: kept.value };
				await tick();
				next.click();
			};
			next.addEventListener('click', keep, { signal: undo.signal });
			card
				.querySelector('.rt-calc-step__field input')
				?.addEventListener('keydown', (event) => event.key === 'Enter' && keep(event), {
					signal: undo.signal
				});
		});
		return () => undo.abort();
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
	const episodeId = $derived(
		page.url.searchParams.get('from') === 'episode' ? page.url.searchParams.get('ep') : ''
	);
	const episode = $derived(episodeId ? dealForEpisode(episodeId) : null);
	const partner = $derived(currentPartner(page.url));

	async function runAll() {
		step = calculator.steps.length - 1;
		await tick();
		const card = document.querySelector('.rt-calculator__stepping');
		const run = card?.querySelector('.rt-calc-step__row .rt-button');
		const skip = card?.querySelector('.rt-calc-step__foot .rt-button--tint');
		const answered = !['', undefined, null].includes(values[calculator.steps[step].key]);
		(answered ? run : (skip ?? run))?.click();
	}

	let elite = $state(false);
	onMount(() => {
		elite = isEliteMember();
	});

	let { data } = $props();

	let hud = $state(null);
	let hudFilled = {};
	const hudZip = $derived(/^\d{5}$/.test(values.zip ?? '') ? values.zip : '');
	const showHud = $derived(
		stepping && !!HUD_FILLS[base?.id] && !!hudZip && HUD_KEYS.includes(currentKey)
	);

	let labor = $state(null);
	let laborFilled = '';
	const showLabor = $derived(
		stepping &&
			LABOR_CALCULATORS.has(base?.id) &&
			!!hudZip &&
			(currentKey === 'zip' || currentKey === 'labor')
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
	let method = $state('');
	const shown = $derived(
		quick && method && method !== calculator.id
			? (findCalculator(method) ?? calculator)
			: calculator
	);
	const TAB_IDS = [
		'cash-flow',
		'brrrr',
		'flip',
		'house-hack',
		'small-multifamily',
		'short-term',
		'mid-term',
		'section-8-cash-flow',
		'better-than-cash-flow'
	];
	const dealTabs = TAB_IDS.map((id) => findCalculator(id))
		.filter(Boolean)
		.map((c) => ({ id: c.id, label: c.name, icon: c.icon }));
	const dealSteps = TAB_IDS.flatMap((id) => findCalculator(id)?.steps ?? []);
	const tabs = $derived(TAB_IDS.includes(data.id) ? dealTabs : []);
	let quickCalc = $state();
	let sideTabs = $state();
	const linkedTab = $derived(page.url.searchParams.get('method'));
	const activeTab = $derived(
		quick ? method || (TAB_IDS.includes(linkedTab) ? linkedTab : data.id) : data.id
	);
	const sideTopics = $derived(
		tabs.map((tab) => ({
			...tab,
			href:
				quick && tab.id !== calculator.id
					? `/analyze/cash-flow?method=${tab.id}`
					: `/analyze/${tab.id}`
		}))
	);
	function followTab(event, tab) {
		if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
		event.preventDefault();
		if (quick) quickCalc?.pickTab(tab.id);
		else goto(tab.href, { reset: false });
	}
	let subTo = $state(false);
	let adu = $state(false);
	let bedroom = $state(false);
	const shape = (vals) => {
		const c = withUnitRents(withOptions(base, { subTo, adu, bedroom }), vals.units);
		const shaped = c.stepsFor ? { ...c, steps: c.stepsFor(vals) } : c;
		if (!shaped.steps.some((s) => s.guess)) return shaped;
		const steps = shaped.steps.map((s) => {
			const guess = s.guess ? roundGuess(s, s.guess(vals)) : 0;
			return guess > 0 ? { ...s, placeholder: guess.toLocaleString('en-US') } : s;
		});
		return { ...shaped, steps };
	};
	const calculator = $derived.by(() => shape(values));

	$effect(() => {
		const last = calculator.steps.length - 1;
		if (step > last) step = Math.max(0, last);
	});

	let saved = $state([]);
	onMount(() => {
		saved = listSaved();
	});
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
		const nextValues = { ...values, [picker.key]: ordered.join(',') };
		if (values.changes) nextValues.changes = forgetSection(values.changes, id);
		if (!stepping) reprints += 1;
		const key = calculator.steps[step]?.key;
		const steps = shape(nextValues).steps;
		const at = steps.findIndex((s) => s.key === key);
		values = nextValues;
		step = at !== -1 ? at : Math.min(step, Math.max(0, steps.length - 1));
	}

	async function addType(id) {
		if (!picker) return;
		if (!picker.selected(values).includes(id)) toggleType(id);
		await tick();
		const first = picker.types.find((t) => t.id === id)?.asks?.[0];
		const at = calculator.steps.findIndex((s) => s.key === first);
		if (at !== -1) step = at;
		stepping = true;
		await tick();
		document
			.querySelector('.rt-calculator__stepping')
			?.scrollIntoView({ behavior: 'smooth', block: 'center' });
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
		onfill: () => fillRentals(),
		adds: [],
		onadd: (id) => addType(id)
	});

	$effect(() => {
		const selected = picker ? picker.selected(values) : [];
		const types = picker?.types ?? [];
		typeProps.types = types
			.filter((t) => !t.add || selected.includes(t.id))
			.map((t) => (picker.labelFor ? { ...t, label: picker.labelFor(t, values) } : t));
		typeProps.adds = types.filter((t) => t.add && !selected.includes(t.id));
		typeProps.title = picker?.title ?? '';
		typeProps.note = picker?.note ?? '';
		typeProps.selected = selected;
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
	let reprints = $state(0);
	let adjusting = $state(false);
	let adjusted = false;

	$effect(() => {
		if (adjusting || !adjusted) return;
		adjusted = false;
		reprints += 1;
	});

	$effect(() => {
		if (stepping || gate || base?.id !== 'rehab') return;
		void reprints;
		let button = null;
		let host = null;
		let live = true;
		tick().then(() => {
			const rail = live && document.querySelector('.rt-calculator__rail');
			if (!rail) return;
			host = document.createElement('div');
			rail.prepend(host);
			button = mount(RehabAdjustButton, {
				target: host,
				props: { onclick: () => (adjusting = true) }
			});
		});
		return () => {
			live = false;
			if (button) unmount(button);
			host?.remove();
		};
	});

	const currentKey = $derived(calculator.steps[step]?.key);
	const stepLoan = $derived(currentKey === 'loanClosing' ? loanFor(calculator, values) : null);

	let deal = $state(null);
	$effect(() => {
		const url = page.url;
		deal = base?.id === 'rehab' ? dealFor(url) : null;
	});
	const rehabTotal = $derived(
		deal && !stepping && runs ? Math.round(calculator.figures(values).total) : 0
	);
	const rehabMoney = $derived(`$${rehabTotal.toLocaleString('en-US')}`);
	const showSubTo = $derived(stepping && canSubTo(base) && SUB_TO_KEYS.includes(currentKey));
	const showLoanHelp = $derived(calculator.steps.some((s) => LOAN_KEYS.includes(s.key)));
	const showPmHelp = $derived(PM_CALCULATORS.has(base?.id));
	const showCpaHelp = $derived(CPA_CALCULATORS.has(base?.id) && !!cpa.href);
	const showHouseAd = $derived(HOUSE_AD_CALCULATORS.has(base?.id));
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
			(currentKey === bedroomAfterKey(base) || BEDROOM_KEYS.includes(currentKey))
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
			.querySelector('.rt-calculator__stepping')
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
			(currentKey === aduAfterKey(base) ||
				(aduAfterKey(base) === 'rent' && /^unitRent\d$/.test(currentKey ?? '')) ||
				ADU_KEYS.includes(currentKey))
	);

	$effect(() => {
		if (!subTo) return;
		const down = subToDownPercent(values);
		if (down && values.down !== down) values = { ...values, down };
	});
	const keepSubTo = (next) =>
		subTo ? { ...next, down: subToDownPercent(next) || next.down } : next;
	const blank = (c) => Object.fromEntries(c.steps.map((s) => [s.key, s.default ?? '']));

	let stepping = $state(true);
	const quick = $derived(calculator.id === 'cash-flow' && !gate);
	const DEAL_CALCS = new Set([
		'section-8-cash-flow',
		'small-multifamily',
		'commercial',
		'rental-strategy'
	]);
	const dealResult = $derived.by(() => {
		if (stepping || gate || !DEAL_CALCS.has(calculator.id)) return null;
		try {
			const out = calculator.run(values);
			return Number.isFinite(out?.value) ? out : null;
		} catch {
			return null;
		}
	});
	let step = $state(0);
	let values = $state({});
	const growthGuesses = $derived(calculator.steps.some((s) => s.key === 'marketGrowth'));
	$effect(() => {
		const where = page.url.searchParams.get('address')?.trim() ?? '';
		if (!growthGuesses || !where) return;
		let live = true;
		marketRates(where).then(
			(found) => {
				if (!live || !found) return;
				values = {
					...values,
					marketApp: Number.isFinite(found.app) ? found.app : undefined,
					marketRent: Number.isFinite(found.rent) ? found.rent : undefined
				};
			},
			() => {}
		);
		return () => {
			live = false;
		};
	});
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

	async function meterRun() {
		gate = null;
		recordResult(calculator, values);
		return true;
	}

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
		const changes = c.id === 'rehab' ? readChanges(page.url.searchParams.get('changes')) : {};
		if (Object.keys(changes).length) found.changes = writeChanges(changes);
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
			...(TAB_IDS.includes(base.id) ? prefill({ steps: dealSteps }) : {}),
			...prefill(opened),
			...(count && rent && /^\d+(\.\d+)?$/.test(rent) ? splitRent(rent, count) : {})
		};
		autoRun =
			['result', 'episode'].includes(page.url.searchParams.get('from')) ||
			(page.url.searchParams.get('from') === 'property' &&
				opened.steps.every((s) => s.canSkip || s.options || s.key in filled));
		subTo = false;
		adu = false;
		bedroom = false;
		values = { ...blank(opened), ...filled };
		stepping = true;
		step = firstOpen(
			untrack(() => shape(values)),
			filled
		);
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

<div
	class="calculator"
	class:calculator--rehab={data.id === 'rehab'}
	class:with-side-tabs={data.id === 'rehab' || tabs.length > 0}
>
	{#if data.id === 'rehab'}
		<EstimatorTabs active="rehab" />
	{:else if tabs.length}
		<SideTabs
			topics={sideTopics}
			active={activeTab}
			label="Calculators"
			onfollow={followTab}
			bind:side={sideTabs}
		/>
	{/if}
	{#if deal && stepping}
		<div class="calculator__deal calculator__deal--top">
			<DealPrompt
				title="Pricing the rehab for your {deal.name} deal"
				note="Answer these and we’ll bring the budget back to your {deal.name}."
				label="Back to my {deal.name}"
				href={backHref(deal, 0)}
			/>
		</div>
	{/if}
	{#if quick}
		<QuickCalc
			bind:this={quickCalc}
			tabsEl={sideTabs}
			{calculator}
			bind:values
			bind:method
			{elite}
			forumName={forumName(calculator.id)}
			onpost={postReceipt}
			{tabs}
		/>
		<div class="calculator__form-link">
			<Button variant="link" href="/analyze/property">Use the full property form</Button>
		</div>
	{:else}
		{#key `${calculator.id}:${reprints}`}
			<Calculator
				{calculator}
				section={data.id === 'rehab' ? 'Estimators' : 'Calculators'}
				sectionHref={data.id === 'rehab' ? '/estimators/rent' : '/analyze'}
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
				sourcesLabel={calculator.sources ? 'See which are our estimates' : 'Sources'}
				sourcesHref={calculator.sources ? '#where-from' : '/trust'}
				bar={showsResultBar(calculator.id)}
				locked={!!gate}
			>
				{#snippet upsell()}
					<Paywall
						progress={{
							used: gate.used,
							limit: gate.limit,
							noun: 'deal checks',
							one: 'deal check'
						}}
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
		{#if !stepping && !gate && calculator.id === 'rehab'}
			<div class="calculator__funnel">
				<RehabFinish {calculator} {values} forum={forumName(calculator.id)} onpost={postReceipt} />
				<RehabAdjust
					{calculator}
					bind:values
					bind:open={adjusting}
					onchange={() => (adjusted = true)}
				/>
			</div>
		{/if}
		{#if !stepping && !gate && calculator.id !== 'rehab'}
			<div class="calculator__funnel"><AddToFunnel {calculator} {values} /></div>
		{/if}
		{#if dealResult}
			<DealNext
				good={dealResult.value > 0}
				title="This deal cash flows (+{formatValue(dealResult.value, 'money')}{dealResult.per ??
					''})."
			/>
		{/if}
	{/if}
	{#if !gate && !quick}
		{#key calculator.id}
			<TodaysRate {calculator} bind:values />
		{/key}
	{/if}
	{#if stepping && !gate && !quick && currentKey === 'loanClosing' && stepLoan}
		<div class="calculator__deal">
			<p class="calculator__payment">
				<span
					>Mortgage{stepLoan.interestOnly
						? ' · interest only'
						: stepLoan.pmi > 0
							? ` · includes ${formatValue(stepLoan.pmi, 'money')} PMI`
							: ''}</span
				>
				<b>{formatValue(stepLoan.payment + (stepLoan.pmi || 0), 'money')}/mo</b>
			</p>
			<DealPrompt
				icon={loanOfficer.icon}
				title="Want to speak with a licensed loan officer?"
				note={loanOfficer.note}
				label={loanOfficer.label}
				href={loanOfficer.href}
				target="_blank"
				rel="noopener sponsored"
			/>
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
	{#if !stepping && !gate}
		{#key calculator.id}
			<div class="calculator__fix">
				<FixDeal
					calculator={shown}
					bind:values
					fixable={canMakeItWork(base)}
					{elite}
					adjust={keepSubTo}
				/>
			</div>
		{/key}
	{/if}
	{#if showLoanHelp && !gate && !stepping && !quick}
		<div class="calculator__loan calculator__loan--result">
			<LoanOfficerAd {values} />
		</div>
	{/if}
	{#if !stepping && !gate && base?.id === 'rehab'}
		<RehabBid {calculator} {values} />
	{/if}
	{#if !stepping && !gate}
		{#if calculator.id !== 'rehab'}
			<ReviewDeal forum={forumName(calculator.id)} onpost={postReceipt} />
		{/if}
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
			<AllFields calculator={shown} bind:values live />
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
	{#if deal && !stepping && rehabTotal}
		<div class="calculator__deal">
			<DealPrompt
				strong
				title="Your rehab budget is {rehabMoney}"
				note="We’ll put it in your {deal.name} deal, next to the numbers you already typed."
				label="Use {rehabMoney} in my {deal.name}"
				href={backHref(deal, rehabTotal)}
			/>
		</div>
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
	{#if showLoanHelp && !gate && stepping && !quick && currentKey !== 'loanClosing'}
		<div class="calculator__loan">
			<LoanOfficerAd {values} />
		</div>
	{/if}
	{#if !quick && (showPmHelp || showCpaHelp || showHouseAd || podcast)}
		<div class="calculator__help">
			{#if showCpaHelp}<HelpPrompt {...cpa} />{/if}
			{#if showPmHelp}<HelpPrompt {...propertyManager} />{/if}
			{#if showHouseAd}<HouseAd placement={SHORT_TERM_CALCULATOR} />{/if}
			{#if podcast}<HelpPrompt {...podcast} />{/if}
		</div>
	{/if}
	<div class="calculator__step-bar"><DealStepBar /></div>
	{#if !quick}
		<div class="calculator__related">
			<RelatedLinks links={relatedLinks({ kind: 'calculator' })} />
		</div>
	{/if}
	{#if !quick && calculator.sources}
		<RehabSources sources={calculator.sources} />
	{/if}
	{#if !quick && calculator.disclaimer}
		<p class="calculator__disclaimer">{calculator.disclaimer}</p>
	{/if}
</div>

<style>
	:global(.rt-calculator__rail) {
		scroll-margin-top: 5rem;
	}
	.calculator--rehab :global(.rt-calculator__rail) {
		scroll-margin-top: calc(var(--header-bottom, 5rem) + var(--rt-space-4));
	}
	.calculator--rehab :global(.rt-calculator__subject) {
		display: none;
	}
	@media (hover: none) and (pointer: coarse) {
		:global(.rt-calc-step__hint) {
			display: none;
		}
	}
	.calculator__all {
		max-width: var(--rt-width-wide);
		margin: 1rem auto 0;
	}
	.calculator__boost {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		max-width: var(--rt-width-read);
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
		max-width: var(--rt-width-read);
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
		max-width: var(--rt-width-read);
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
		max-width: var(--rt-width-read);
		margin: 1rem auto 0;
		text-align: center;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	.calculator__disclaimer {
		max-width: var(--rt-width-read);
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
		max-width: var(--rt-width-read);
		margin: 1rem auto 0;
	}
	.calculator {
		padding: var(--rt-space-6) var(--rt-gutter) var(--rt-space-8);
	}
	.calculator__funnel {
		max-width: var(--rt-width-max);
		margin: var(--rt-space-5) auto 0;
	}
	.calculator__funnel:empty {
		display: none;
	}
	.calculator__step-bar {
		max-width: var(--rt-width-max);
		margin: var(--rt-space-6) auto 0;
	}
	.calculator__step-bar:empty {
		display: none;
	}
	.calculator__related {
		max-width: var(--rt-width-max);
		margin: var(--rt-space-7) auto 0;
	}
	.calculator__loan {
		max-width: var(--rt-width-max);
		margin: var(--rt-space-7) auto 0;
	}
	.calculator__form-link {
		max-width: var(--rt-width-max);
		margin: var(--rt-space-4) auto 0;
	}
	.calculator__fix {
		max-width: var(--rt-width-read);
		margin: var(--rt-space-6) auto 0;
	}
	.calculator__loan--result {
		margin: var(--rt-space-6) auto;
	}
	.calculator__deal {
		max-width: var(--rt-width-max);
		margin: 1rem auto 0;
	}
	.calculator__deal--top {
		margin: 0 auto 1rem;
	}
	.calculator__payment {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--rt-space-3);
		margin: 0 0 var(--rt-space-3);
		padding: var(--rt-space-3) var(--rt-space-4);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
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
