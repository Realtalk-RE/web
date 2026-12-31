<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Surface from '#lib/components/Surface/Surface.svelte';
	import CalculatorShare from '#lib/components/Calculator/CalculatorShare.svelte';
	import { cleanNumber, estimates, money } from '#lib/components/Calculator/cashFlow.js';
	import { evaluateDeal, fixNumbers, MIN_CASH_FLOW } from './fixNumbers.js';
	import { GROWTH_RATE, LENDER_MINIMUM } from '#lib/calculators/dealScore.js';
	import { moneyRain } from '#lib/components/Confetti/Confetti.svelte';
	import { goto } from '$app/navigation';
	import { BOARD, getDeal } from '#lib/vault/deals.js';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import SheetHeader from '#lib/components/SheetHeader/SheetHeader.svelte';
	import { openPlans } from '#lib/membership/plans.svelte.js';
	import { addressKey, isPlusMember } from '#lib/calculators/savedProperties.js';
	import { FREE_LOOKS, useLook } from './freeLooks.js';
	import Logo from '#lib/components/Logo/Logo.svelte';
	import AddToFunnel from './AddToFunnel.svelte';
	import DealReceipt from './DealReceipt.svelte';
	import { isSaved, saveDeal, savedHref } from './dealSave.svelte.js';
	import ImmersiveMap from '#lib/components/ImmersiveMap/ImmersiveMap.svelte';
	import { notify } from '#lib/toast/toast.svelte.js';
	import { userPlace } from '#lib/place.svelte.js';
	import FlipNumber from './FlipNumber.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import ResultChart from './ResultChart.svelte';
	import { breakdownBars, monthlyCosts, rentalPick, verdictBanner } from './chartModel.js';
	import { compareStrategies, horizons, loadHistory } from './projections.js';
	import { onMount, tick, untrack } from 'svelte';
	import { page } from '$app/state';
	import { findCalculator } from '#lib/calculators/index.js';
	import { formatValue } from '#lib/components/Calculator/calculators.js';
	import { keyClick } from './keyClick.js';
	import { success, warning } from '#lib/feedback/haptics.js';
	import { fetchHudRent, rentFor, zipFrom } from '#lib/calculators/hudRent.js';
	import TodaysRate from './TodaysRate.svelte';
	import { fade } from 'svelte/transition';
	import { calcFocus } from '#lib/calcFocus.svelte.js';
	import { REHAB_FOR, rehabHref, returnedRehab } from '#lib/calculators/rehabReturn.js';
	import { lowerLabel } from './lowerLabel.js';
	import DealPrompt from './DealPrompt.svelte';
	import SalePriceHelp from './SalePriceHelp.svelte';
	import QuickList from './QuickList.svelte';
	import { inputId, needsNow, totalReturn } from '#lib/calculators/quickList.js';
	import {
		PERIODS,
		fromTyped,
		keptBoxes,
		periodOf,
		toMonth,
		yearText,
		yearlyKeys
	} from '#lib/calculators/yearly.js';
	import { dragScroll } from '#lib/dragScroll.js';
	import DealNext from './DealNext.svelte';
	import FixDeal from './FixDeal.svelte';
	import { canMakeItWork, offersWork } from '#lib/calculators/makeItWork.js';
	import { addedSpaceValue } from '#lib/calculators/addedSpace.js';
	import { loanFor } from '#lib/calculators/loan.js';
	import { takesRentGuess, withRentGuess } from '#lib/calculators/rentGuess.js';
	import { lookupProperty } from '#lib/listings/data.js';
	import { useClerkContext } from 'svelte-clerk';
	import { placeOf } from '#lib/estimators/zipState.js';
	import { fetchZipHome } from '#lib/calculators/zipHome.js';
	import { marketRates } from '#lib/calculators/marketLookup.js';
	import { loanOfficer } from '#lib/calculators/helpLinks.js';

	let {
		calculator,
		values = $bindable(),
		method = $bindable(''),
		elite = false,
		runs = $bindable(0),
		forumName = '',
		onpost,
		tabs = []
	} = $props();

	const linkedMethod = untrack(() => {
		const id = page.url.searchParams.get('method');
		return tabs.some((t) => t.id === id) ? id : '';
	});
	let methodId = $state(untrack(() => linkedMethod || calculator.id));
	const methods = $derived(
		tabs.map((t) => ({
			id: t.id,
			name: t.label,
			icon: t.icon ?? findCalculator(t.id)?.icon ?? 'calculator',
			note: findCalculator(t.id)?.note ?? '',
			calc: t.id === calculator.id ? calculator : findCalculator(t.id)
		}))
	);

	let home = $state.raw(null);
	const current = $derived(
		withRentGuess(methods.find((m) => m.id === methodId)?.calc ?? calculator, home)
	);
	const isCash = $derived(methodId === calculator.id);
	$effect(() => {
		method = methodId;
	});

	let address = $state(untrack(() => page.url.searchParams.get('address') ?? ''));
	$effect(() => {
		const { state } = placeOf(address);
		if (values && values.taxState !== state) values.taxState = state;
	});
	let zipHome = $state.raw({ zip: '', home: null });
	$effect(() => {
		const zip = zipFrom(address);
		if (!zip) return;
		let live = true;
		fetchZipHome(zip).then((home) => {
			if (live) zipHome = { zip, home };
		});
		return () => {
			live = false;
		};
	});
	$effect(() => {
		const zip = zipFrom(address);
		if (!values || (zip && zipHome.zip !== zip)) return;
		const home = zip ? zipHome.home : null;
		const local = {
			zipTaxRate: String(home?.tax_rate || ''),
			zipInsBill: String(home?.insurance?.bill || ''),
			zipInsValue: String(home?.insurance?.value || '')
		};
		for (const [key, value] of Object.entries(local))
			if ((values[key] ?? '') !== value) values[key] = value;
	});
	let hud = $state(null);

	const ZERO_OK = ['tax', 'ins'];

	const FIELDS = $derived(
		current.steps
			.filter((s) => !s.showIf || s.showIf(values))
			.map((s) => ({
				key: s.key,
				name: s.label,
				short: s.short,
				prefix: s.prefix,
				suffix: /^[A-Za-z]/.test(s.suffix ?? '') ? `\u00a0${s.suffix}` : s.suffix,
				decimal: s.suffix === '%' || !!s.decimal,
				hint:
					ZERO_OK.includes(s.key) && !s.guess
						? 'We put in an estimate. Type 0 if you pay none.'
						: s.hint,
				placeholder: s.placeholder,
				options: s.options,
				fallback: s.default,
				optional:
					!!s.options || s.key === 'down' || (s.canSkip && (!ZERO_OK.includes(s.key) || !!s.guess)),
				zeroOk: !!s.canSkip || !!s.zeroOk,
				guess: s.guess,
				breakdown: s.breakdown
			}))
	);
	const HALF_KEYS = $derived.by(() => {
		const shown = new Set(FIELDS.map((f) => f.key));
		const keys = new Set();
		for (const g of current.fields ?? []) {
			const visible = g.keys.filter((k) => shown.has(k));
			const paired = g.loan || g.label === 'Expenses' || g.label === 'Set aside';
			if (paired || (g.label === 'Income' && visible.length > 1))
				for (const k of visible) keys.add(k);
		}
		for (const pair of [
			['sqft', 'addSqft'],
			['beds', 'homeBaths']
		])
			if (pair.every((k) => shown.has(k))) for (const k of pair) keys.add(k);
		return keys;
	});
	const groupStarts = $derived.by(() => {
		const starts = {};
		const seen = new Set();
		for (const f of FIELDS) {
			const group = (current.fields ?? []).find((g) => g.keys.includes(f.key));
			if (!group || seen.has(group.label)) continue;
			seen.add(group.label);
			starts[f.key] = group;
		}
		return starts;
	});
	let expensesPer = $state('month');
	let yearTyped = $state({ key: '', text: '', month: '' });
	const expenseKeys = $derived(yearlyKeys(FIELDS, current.fields));
	let boxPer = $state({});
	const perOf = (f) => periodOf(boxPer, f.key, expensesPer);
	const hasToggle = (f) => ZERO_OK.includes(f.key) && expenseKeys.includes(f.key);
	const isAdd = (f) => f.key === 'addSqft' && f.key !== editingKey && !Number(values.addSqft);
	const amountOnly = (f) =>
		(f.key === editingKey ? display(f) : shown(f)).replace(/\/(mo|yr)$/, '');
	const isYearly = (f) => expenseKeys.includes(f.key) && perOf(f) === 'year';
	const typedText = (f) =>
		isYearly(f) ? yearText(yearTyped, f.key, values[f.key]) : (values[f.key] ?? '');
	const loanEnd = $derived(
		(current.fields ?? []).find((g) => g.keys.includes('loanClosing'))?.keys.at(-1) ?? ''
	);
	const loanNow = $derived(loanEnd ? loanFor(current, values) : null);
	const totalExpenses = $derived.by(() => {
		if (!loanNow) return null;
		try {
			return monthlyCosts(current.run(values));
		} catch {
			return null;
		}
	});
	const has = (key) => values[key] !== '' && values[key] != null;
	const filled = (f) => has(f.key) && (!!f.options || f.zeroOk || Number(values[f.key]) > 0);
	const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del'];

	const firstMissing = () => FIELDS.find((f) => !f.optional && !filled(f))?.key ?? FIELDS[0].key;
	let active = $state(firstMissing());
	let mobile = $state(false);
	let rained = false;
	let sharing = $state(false);
	let sheetId = $state('');
	let pingKey = $state(0);
	let fix = $state(null);
	let addressSet = $state(
		untrack(
			() => page.url.searchParams.has('picked') || FIELDS.some((f) => !f.options && has(f.key))
		)
	);
	let padOpen = $state(true);
	const DISPLAY_KEY = 'rt-calc-display';
	const DISPLAYS = [
		{ id: 'keypad', label: 'Keypad' },
		{ id: 'list', label: 'List' }
	];
	let showAs = $state('keypad');
	const asList = $derived(showAs === 'list');

	onMount(() => {
		try {
			if (localStorage.getItem(DISPLAY_KEY) === 'list') showAs = 'list';
		} catch {
			showAs = 'keypad';
		}
	});

	function chooseDisplay(next) {
		showAs = next;
		finished = false;
		if (next === 'keypad') addressSet = addressSet || FIELDS.some((f) => !f.options && has(f.key));
		try {
			localStorage.setItem(DISPLAY_KEY, next);
		} catch {
			return;
		}
	}
	const working = $derived(addressSet);
	function setBoxPer(f, next) {
		if (next === perOf(f)) return;
		const text = String(typedText(f));
		boxPer = { ...boxPer, [f.key]: next };
		if (text === '' || assumed === f.key) return;
		const month = fromTyped(text, next);
		if (next === 'year') yearTyped = { key: f.key, text, month };
		values = { ...values, [f.key]: month };
	}

	let note = $state('');
	let shareBusy = $state(false);
	let shareError = $state('');
	let naming = $state(false);
	let title = $state('');
	let draftName = $state('');
	let message = $state('');

	function clearRow(key) {
		finished = false;
		values = { ...values, [key]: '' };
		active = key;
		keyClick();
	}

	function edit(key) {
		finished = false;
		if (key === active) return;
		active = key;
		pingKey += 1;
		keyClick();
		tick().then(() =>
			document
				.querySelector('.quick__row[aria-pressed="true"]')
				?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
		);
	}

	function morphPad(change) {
		const pad = document.querySelector('.quick__pad');
		const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (!pad || calm || !document.startViewTransition) {
			change();
			return Promise.resolve();
		}
		pad.style.viewTransitionName = 'rt-pad';
		const morph = document.startViewTransition(async () => {
			change();
			await tick();
			const next = document.querySelector('.quick__pad');
			if (next && next !== pad) next.style.viewTransitionName = 'rt-pad';
		});
		morph.finished.finally(() => {
			document.querySelector('.quick__pad')?.style.removeProperty('view-transition-name');
			pad.style.removeProperty('view-transition-name');
		});
		return morph.updateCallbackDone;
	}

	function continueFromAddress() {
		morphPad(() => (addressSet = true));
		keyClick();
	}

	let locating = $state(false);
	let locationNote = $state('');
	let mapOpen = $state(false);
	let mapCenter = $state({ lat: 39.5, lon: -98.35 });
	let mapResolving = $state(false);

	async function useMapSpot() {
		mapResolving = true;
		try {
			const query = new URLSearchParams({ lat: String(mapCenter.lat), lon: String(mapCenter.lon) });
			const res = await fetch(`/api/v1/geo/reverse?${query}`);
			if (!res.ok) throw new Error('lookup failed');
			const body = await res.json();
			const place = [body.city, body.region].filter(Boolean).join(', ');
			if (!place) throw new Error('no place');
			address = place;
			locationNote = '';
			mapOpen = false;
			keyClick();
		} catch {
			locationNote = 'We couldn’t name that spot. Type the address instead.';
			mapOpen = false;
		}
		mapResolving = false;
	}

	async function useMyLocation() {
		locating = true;
		locationNote = '';
		const found = await userPlace.request();
		locating = false;
		if (userPlace.status === 'denied') {
			locationNote = 'Location is blocked. Pick the spot on the map or type the address.';
			mapOpen = true;
			return;
		}
		if (!found?.city) {
			locationNote = 'We couldn’t find you. Pick the spot on the map or type the address.';
			mapOpen = true;
			return;
		}
		address = [found.city, found.region].filter(Boolean).join(', ');
		keyClick();
	}

	function skipAddress() {
		address = '';
		morphPad(() => (addressSet = true));
		keyClick();
	}

	$effect(() => {
		const zip = zipFrom(address);
		if (!zip) {
			hud = null;
			return;
		}
		let live = true;
		fetchHudRent(zip).then((found) => {
			if (live) hud = found ? { ...found, zip } : { zip, missing: true };
		});
		return () => {
			live = false;
		};
	});

	const clerk = useClerkContext();
	const rentAddress = $derived(
		(addressSet || asList) && clerk.auth.userId && takesRentGuess(methodId) && zipFrom(address)
			? streetAddress
			: ''
	);
	$effect(() => {
		const asked = rentAddress;
		home = null;
		if (!asked) return;
		let live = true;
		lookupProperty(asked).then(
			(found) => live && (home = found),
			() => {}
		);
		return () => {
			live = false;
		};
	});

	const growthGuesses = $derived(current.steps.some((s) => s.key === 'marketGrowth'));
	$effect(() => {
		const where = address.trim();
		if (!growthGuesses) return;
		let live = true;
		const apply = (found) => {
			if (!live || !values) return;
			const app = Number.isFinite(found?.app) ? found.app : undefined;
			const rent = Number.isFinite(found?.rent) ? found.rent : undefined;
			if (values.marketApp !== app) values.marketApp = app;
			if (values.marketRent !== rent) values.marketRent = rent;
		};
		if (!where) apply(null);
		else marketRates(where).then(apply, () => apply(null));
		return () => {
			live = false;
		};
	});

	const bedCount = $derived(Math.round(Number(values.beds) || 0));
	const rehabMethod = $derived(methodId === 'brrrr' || methodId === 'flip');
	const ideas = $derived.by(() => {
		if (methodId === 'flip' || !bedCount || !hud?.rents) return [];
		const here = rentFor(hud.rents, bedCount);
		const more = rentFor(hud.rents, bedCount + 1);
		const list = [
			{
				key: 'market',
				title: `Market rent for ${bedCount} bedrooms`,
				detail: `HUD’s fair market rent near ${hud.zip} is ${money(here)}/mo.`,
				apply: { rent: String(here) }
			},
			{
				key: 'bedroom',
				title: rehabMethod ? 'Cut a room into a new bedroom' : 'Add a bedroom',
				detail: `${rehabMethod ? 'In the rehab, reshape it' : 'Reshape it'} into ${bedCount + 1} bedrooms. Rent could go to ${money(more)}/mo, ${money(more - here)} more.`,
				apply: { beds: String(bedCount + 1), rent: String(more) }
			}
		];
		if (bedCount > 1) {
			const others = Math.round((here * (bedCount - 1)) / bedCount);
			list.push({
				key: 'hack',
				title: 'Live in one, rent the rest',
				detail: `Keep one bedroom and rent ${bedCount - 1}. The others bring about ${money(others)}/mo.`,
				apply: { rent: String(others) }
			});
		}
		return list;
	});

	function applyIdea(idea) {
		values = { ...values, ...idea.apply };
		keyClick();
	}

	function pick(key) {
		edit(key);
		padOpen = true;
	}

	let finished = $state(false);
	const editingKey = $derived(addressSet && !finished ? active : '');
	const field = $derived(FIELDS.find((f) => f.key === active) ?? FIELDS[0]);
	const order = $derived.by(() => {
		let lead = 0;
		while (
			lead < FIELDS.length - 1 &&
			FIELDS[lead].optional &&
			!has(FIELDS[lead].key) &&
			FIELDS[lead].key !== active
		)
			lead += 1;
		return [...FIELDS.slice(lead), ...FIELDS.slice(0, lead)];
	});
	const index = $derived(order.findIndex((f) => f.key === field.key));
	const missing = $derived(FIELDS.filter((f) => !f.optional && !filled(f)));
	const suggests = (f) => !!f.guess || (ZERO_OK.includes(f.key) && estimates[f.key] != null);
	const canMove = $derived(filled(field) || (suggests(field) && !has(field.key)));
	const zeroBlocked = $derived(has(field.key) && !canMove);
	let assumed = $state('');

	$effect(() => {
		const keys = FIELDS.filter((f) => ZERO_OK.includes(f.key) && !f.guess && f.key !== active).map(
			(f) => f.key
		);
		const empty = keys.filter((key) => !has(key));
		if (!empty.length) return;
		untrack(() => {
			const patch = Object.fromEntries(empty.map((key) => [key, String(estimates[key])]));
			values = { ...values, ...patch };
		});
	});

	$effect(() => {
		const f = field;
		if (!addressSet || asList) return;
		untrack(() => {
			assumed = '';
			if (has(f.key)) return;
			const guess = guessFor(f);
			if (!guess) return;
			values = { ...values, [f.key]: guess };
			assumed = f.key;
		});
	});
	const ready = $derived(missing.length === 0);
	let fixedFor = $state('');
	$effect(() => {
		if (ready) fixedFor = methodId;
	});
	let fixDeal = $state();
	const fixing = $derived(fixedFor === methodId && canMakeItWork(current));
	const nextEmpty = $derived(
		order.slice(index + 1).find((f) => (f.optional ? !has(f.key) : !filled(f)))
	);
	const completes = $derived(ready && !nextEmpty);

	let printRuns = $state(0);

	function showReceipt() {
		sheetId = '';
		finished = true;
		padOpen = false;
		printRuns += 1;
	}

	function showResult() {
		if (resultGood) success();
		else warning();
		sheetId = methodId;
	}

	function openShare() {
		sheetId = '';
		sharing = true;
	}

	function shareFromSheet() {
		const from = document.querySelector('dialog.rt-sheet[open]');
		const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (!from || calm || !document.startViewTransition) {
			openShare();
			return;
		}
		from.style.viewTransitionName = 'rt-morph-panel';
		const morph = document.startViewTransition(async () => {
			from.style.viewTransitionName = '';
			openShare();
			await tick();
			const to = document.querySelector('dialog.rt-calc-share[open]');
			if (to) to.style.viewTransitionName = 'rt-morph-panel';
		});
		morph.finished.finally(() => {
			document.querySelector('dialog.rt-calc-share')?.style.removeProperty('view-transition-name');
		});
	}

	function save() {
		if (title || streetAddress) {
			saveFromSheet(title);
			return;
		}
		draftName = title;
		const from = document.querySelector('dialog.rt-sheet[open]');
		const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (!from || calm || !document.startViewTransition) {
			naming = true;
			return;
		}
		from.style.viewTransitionName = 'rt-save-panel';
		const morph = document.startViewTransition(async () => {
			naming = true;
			await tick();
		});
		morph.finished.finally(() => from.style.removeProperty('view-transition-name'));
	}

	let fading = $state(false);

	function closeResult() {
		if (fading) return;
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
			sheetId = '';
			naming = false;
			return;
		}
		fading = true;
		setTimeout(() => {
			fading = false;
			sheetId = '';
			naming = false;
		}, 220);
	}

	let dealId = $state('');
	let dealAddress = $state('');
	const streetAddress = $derived(/^\d+\s+\S/.test(address.trim()) ? address.trim() : '');
	const openDealId = $derived(addressKey(dealAddress) === addressKey(address) ? dealId : '');
	const saveLabel = $derived(openDealId ? 'Update my deal' : 'Add to Deal funnel');
	const cardLabel = $derived(openDealId ? 'Update my deal' : 'Create a deal card');

	function seeSaved() {
		sheetId = '';
		goto(savedHref());
	}

	function keepDeal(name = title) {
		const id = saveDeal(current, values, name, { dealId: openDealId, address: streetAddress });
		if (!id) return;
		dealId = id;
		dealAddress = address;
		title = name;
	}

	function saveFromSheet(name) {
		keepDeal(name);
		const stage = getDeal(dealId)?.stage;
		notify(`Saved to ${BOARD.find((s) => s.id === stage)?.label ?? 'My doors'} in Deal funnel`, {
			href: savedHref(),
			actionLabel: 'View',
			record: false
		});
		naming = false;
		sheetId = '';
	}

	function confirmName() {
		const name = draftName.trim();
		if (name) saveFromSheet(name);
	}

	async function post(text) {
		shareBusy = true;
		shareError = '';
		try {
			return (await onpost(text)) !== false;
		} catch (err) {
			shareError = err?.message || 'Couldn’t post that. Try again.';
			return false;
		} finally {
			shareBusy = false;
		}
	}

	async function copyLink() {
		const params = Object.fromEntries(
			Object.entries(values).filter(([, v]) => v !== '' && v != null)
		);
		const url = `${location.origin}/analyze/${calculator.id}?${new URLSearchParams({ ...params, from: 'result' })}`;
		try {
			await navigator.clipboard.writeText(url);
		} catch {
			return;
		}
	}

	const deal = $derived(evaluateDeal(values));
	const downPercent = $derived(deal.downPercent);
	const r = $derived(deal.r);
	const cashIn = $derived(deal.cashIn);
	const dscr = $derived(deal.dscr);
	const cashOnCash = $derived(deal.cashOnCash);
	const capRate = $derived(deal.capRate);
	const capRateText = $derived.by(() => {
		const price = Number(values.price) || 0;
		if (price <= 0 || !(Number(values.rent) > 0)) return '';
		const allIn = price + (methodId === 'brrrr' ? Number(values.rehab) || 0 : 0);
		return `${((capRate * price) / allIn).toFixed(1)}% cap rate`;
	});
	const addedSpace = $derived(addedSpaceValue(values));
	let equityOpen = $state(false);
	function cashOnCashOf(calc) {
		try {
			const row = calc
				?.receipt?.(values)
				?.ratios?.find((ratio) => /^cash.on.cash/i.test(ratio.label));
			return row && Number.isFinite(row.value) ? row : null;
		} catch {
			return null;
		}
	}
	let history = $state(null);
	let historyError = $state('');
	let horizon = $state(10);
	let compared = $state([]);

	const SESSION_KEY = 'rt-quick-calc';
	let sessionReady = $state(false);

	onMount(() => {
		try {
			const kept = JSON.parse(sessionStorage.getItem(SESSION_KEY) ?? 'null');
			if (kept && !['picked', 'address', 'from'].some((key) => page.url.searchParams.has(key))) {
				if (!linkedMethod && methods.some((m) => m.id === kept.methodId)) methodId = kept.methodId;
				const linked = Object.fromEntries(
					Object.entries(values).filter(
						([key, value]) => value !== '' && page.url.searchParams.has(key)
					)
				);
				values = { ...values, ...kept.values, ...linked };
				address = kept.address ?? '';
				title = kept.title ?? '';
				dealId = getDeal(kept.dealId)?.id ?? '';
				dealAddress = kept.dealAddress ?? '';
				addressSet = !!kept.addressSet;
				if (kept.active) active = kept.active;
				if (kept.expensesPer) expensesPer = kept.expensesPer;
				boxPer = kept.boxPer ?? {};
			}
		} catch {
			sessionStorage.removeItem(SESSION_KEY);
		}
		const opened = getDeal(page.url.searchParams.get('deal') ?? '');
		if (opened) {
			dealId = opened.id;
			dealAddress = address;
			title = opened.name;
		}
		const rehab = returnedRehab(page.url);
		if (rehab && FIELDS.some((f) => f.key === 'rehab')) {
			values = { ...values, rehab };
			active = firstMissing();
		}
		sessionReady = true;
	});

	$effect(() => {
		if (!sessionReady) return;
		try {
			sessionStorage.setItem(
				SESSION_KEY,
				JSON.stringify({
					methodId,
					values,
					address,
					title,
					addressSet,
					active,
					dealId,
					dealAddress,
					expensesPer,
					boxPer
				})
			);
		} catch {
			return;
		}
	});

	onMount(() => {
		loadHistory().then(
			(loaded) => (history = loaded),
			() => (historyError = 'Couldn’t load market history. Try again in a moment.')
		);
	});

	const series = $derived(history ? compareStrategies({ values, history, years: horizon }) : []);
	let chartView = $state('bars');
	let chartStage = $state();
	const canSwitchChart = $derived(
		ready && chartBars.length > 0 && (!history || series.some((line) => line.works !== null))
	);
	async function switchChart(next) {
		chartView = next;
		await tick();
		const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
		chartStage?.scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' });
	}

	let seeded = false;
	$effect(() => {
		if (seeded || !series.length) return;
		const working = series.filter((item) => item.works === true).slice(0, 3);
		const fallback = series.filter((item) => item.works !== null).slice(0, 1);
		const ids = (working.length ? working : fallback).map((item) => item.id);
		if (!ids.length) return;
		seeded = true;
		compared = ids;
	});

	const chartSummary = $derived.by(() => {
		if (!ready) return null;
		try {
			return current.run(values);
		} catch {
			return null;
		}
	});
	const BAR_MODES = new Set([
		'flip',
		'brrrr',
		'house-hack',
		'dscr',
		'short-term',
		'mid-term',
		'section-8-cash-flow'
	]);
	const barMode = $derived(BAR_MODES.has(methodId) ? methodId : 'rent');
	const barFacts = $derived.by(() => {
		if (!ready || barMode === 'rent') return null;
		const f = (() => {
			try {
				return current.figures?.(values) ?? null;
			} catch {
				return null;
			}
		})();
		const n = (v) => Number(v) || 0;
		if (barMode === 'dscr') return f ? { ratio: f.ratio, payment: f.payment } : null;
		if (barMode === 'short-term')
			return {
				nightly: n(values.adr),
				occ: n(f?.occ ?? values.occ),
				furnish: n(values.strFurnish)
			};
		if (barMode === 'mid-term') return { furnish: n(values.mtrFurnish) };
		if (barMode === 'section-8-cash-flow' && f)
			return {
				fmr: f.fmr,
				ps: f.ps,
				ua: f.tenantPays ? f.ua : 0,
				marketRent: f.hasMarket ? f.marketRent : 0,
				edge: f.edge
			};
		return null;
	});
	const chartBars = $derived(breakdownBars(chartSummary, { skipDisplay: barMode === 'brrrr' }));
	const unitRents = $derived(
		Object.keys(values)
			.filter((key) => /^unitRent\d+$/.test(key) && Number(values[key]) > 0)
			.sort()
			.map((key, i) => ({ label: `Unit ${i + 1}`, amount: Number(values[key]) }))
	);
	const chartBanner = $derived(verdictBanner(methodId, chartSummary, resultGood));
	const rentalBest = $derived(ready ? rentalPick(values) : null);

	const equity10 = $derived(deal.equity10);
	const score = $derived(deal.score);

	const up = $derived(r.cashFlow >= 0);
	const good = $derived(deal.good);
	const reasons = $derived.by(() => {
		const value = (key) => score.parts.find((p) => p.key === key)?.value ?? 0;
		const list = [
			{
				key: 'cashFlow',
				title: 'Cash flow',
				detail:
					r.cashFlow >= 0
						? `You keep ${money(r.cashFlow)} a month after every bill.`
						: `You lose ${money(Math.abs(r.cashFlow))} a month after every bill.`
			},
			{
				key: 'lender',
				title: 'Lender test',
				detail: `Rent covers the loan ${dscr.toFixed(2)} times. Lenders want ${LENDER_MINIMUM} or more.`
			},
			{
				key: 'return',
				title: 'Return on your cash',
				detail: `${cashOnCash.toFixed(1)}% a year on the ${money(cashIn)} you put in.`
			},
			{
				key: 'cap',
				title: 'Cap rate',
				detail: `${capRate.toFixed(1)}% a year before the loan.`
			},
			{
				key: 'equity',
				title: 'Equity in 10 years',
				detail: `${money(equity10)} built up if the house gains ${GROWTH_RATE * 100}% a year.`
			}
		].map((reason) => ({
			...reason,
			ok: reason.key === 'cashFlow' ? r.cashFlow >= MIN_CASH_FLOW : value(reason.key) >= 50
		}));
		return list.toSorted((a, b) => (good ? b.ok - a.ok : a.ok - b.ok));
	});
	const headline = $derived(
		good ? 'Congratulations, this deal works.' : 'This deal doesn’t work yet.'
	);
	const lead = $derived(
		good
			? `It clears ${money(MIN_CASH_FLOW)} a month. Here’s what makes it good.`
			: r.cashFlow < 0
				? 'It loses money every month. Here’s why.'
				: `It makes under ${money(MIN_CASH_FLOW)} a month. Here’s why.`
	);

	const fixLabel = (key) => FIELDS.find((f) => f.key === key)?.name ?? key;
	const fixFormat = (key, n) => (key === 'price' || key === 'rent' ? money(n) : `${n}%`);
	const fixHeadline = $derived(
		fix?.fixed ? 'Here’s a version that works.' : 'Even with fixes, this one is tight.'
	);
	const fixLead = $derived.by(() => {
		if (!fix) return '';
		const names = fix.changes.map((c) => lowerLabel(fixLabel(c.key)));
		if (!names.length) return 'None of the numbers could move to make this work.';
		const list =
			names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0];
		return fix.fixed
			? `Moving ${list} is enough to turn it around.`
			: `We moved ${list} as far as is realistic and it still falls short.`;
	});

	function resetFromSheet() {
		keyClick();
		clearEverything();
	}

	function fixMine() {
		fix = fixNumbers(values);
		sheetId = '';
	}

	function useFixed() {
		values = { ...values, ...fix.patch };
		fix = null;
	}

	function outcomeFor(method) {
		const calc = method.calc;
		if (!calc) return { state: 'idle', needs: [] };
		const needs = calc.steps
			.filter((s) => !s.canSkip && !s.options && s.key !== 'down' && !has(s.key))
			.map((s) => s.label);
		if (needs.length) return { state: 'idle', needs };
		if (method.id === calculator.id) return { state: good ? 'works' : 'fails', needs: [] };
		try {
			const summary = calc.run(values);
			return { state: summary.up ? 'works' : 'fails', needs: [], summary };
		} catch {
			return { state: 'idle', needs: [] };
		}
	}

	const outcomes = $derived(Object.fromEntries(methods.map((m) => [m.id, outcomeFor(m)])));

	function selectMethod(id) {
		applyMethod(id);
		keyClick();
		const state = outcomes[id]?.state;
		if (state === 'works') success();
		else if (state === 'fails') warning();
	}

	function applyMethod(id) {
		methodId = id;
		const calc = methods.find((m) => m.id === id)?.calc ?? calculator;
		const first = calc.steps.find(
			(st) => !st.canSkip && !st.options && st.key !== 'down' && !has(st.key)
		);
		active = (first ?? calc.steps[0]).key;
	}

	const resultGood = $derived(isCash ? good : outcomes[methodId]?.state === 'works');
	const summaryNow = $derived(outcomes[methodId]?.summary ?? null);
	const dealNextTitle = $derived(
		isCash
			? `This deal cash flows (+${money(Math.abs(r.cashFlow))}/mo).`
			: `The ${methods.find((m) => m.id === methodId)?.name ?? 'numbers'} numbers work${
					summaryNow
						? ` (${summaryNow.label}: ${formatValue(summaryNow.value, summaryNow.format)}${summaryNow.per ?? ''})`
						: ''
				}.`
	);
	const returnStat = $derived(ready ? returnOf(methodId) : null);

	const offersFix = $derived(
		ready && canMakeItWork(current) && offersWork(returnStat?.value, resultGood)
	);

	let member = $state(false);
	let maximized = $state(false);
	onMount(() => {
		member = isPlusMember();
	});
	const everyResult = $derived(
		methods.map((m) => {
			const outcome = outcomes[m.id];
			const own = m.id === calculator.id;
			const summary = own
				? ready
					? { value: r.cashFlow, format: 'money', per: '/mo', up }
					: null
				: (outcome?.summary ?? null);
			return {
				id: m.id,
				name: m.name,
				icon: m.icon,
				state: own ? (ready ? (good ? 'works' : 'fails') : 'idle') : (outcome?.state ?? 'idle'),
				needs: outcome?.needs ?? [],
				figure: summary ? `${formatValue(summary.value, summary.format)}${summary.per ?? ''}` : '',
				label: own ? 'Cash flow' : (summary?.label ?? ''),
				ret: returnOf(m.id)
			};
		})
	);

	function pickMethod(id) {
		maximized = false;
		selectMethod(id);
	}

	const pickKey = $derived(`${values.price}|${values.rent}|${address}`);
	let pickOpen = $state(true);
	$effect(() => {
		if (!rentalBest || !ready) return;
		const key = pickKey;
		pickOpen = member || useLook(key);
	});

	function investedText(calc) {
		let base = cashIn;
		try {
			const own = calc?.figures?.(values)?.cashIn;
			if (Number.isFinite(own) && own > 0) base = own;
		} catch {
			base = cashIn;
		}
		return base > 0 ? `on ${money(base)} invested` : 'on your cash invested';
	}

	function returnOf(id) {
		const method = methods.find((m) => m.id === id);
		const calc = method?.calc;
		const own = id === calculator.id;
		const summary = outcomes[id]?.summary ?? null;
		if (id === 'flip') {
			try {
				const f = calc?.figures?.(values);
				if (f && f.cashIn > 0 && Number.isFinite(f.profit))
					return {
						label: 'ROI',
						value: (f.profit / f.cashIn) * 100,
						detail: `on ${money(f.cashIn)} invested`
					};
			} catch {
				return null;
			}
			return null;
		}
		if (own)
			return cashIn > 0 && Number.isFinite(cashOnCash)
				? {
						label: 'Cash-on-Cash return',
						value: cashOnCash,
						detail: `on ${money(cashIn)} invested`
					}
				: null;
		const row = cashOnCashOf(calc);
		if (row)
			return {
				label: 'Cash-on-Cash return',
				value: row.value,
				detail: investedText(calc)
			};
		if (summary?.per?.includes('mo') && cashIn > 0)
			return {
				label: 'Cash-on-Cash return',
				value: ((summary.value * 12) / cashIn) * 100,
				detail: `on ${money(cashIn)} invested`
			};
		return null;
	}
	const listStats = $derived.by(() => {
		const open = !needsNow(missing, current.fields).length;
		const rows = [];
		if (isCash) {
			const total = totalReturn({
				cashFlow: r.cashFlow,
				cashIn,
				loan: deal.loan,
				rate: deal.rate,
				payment: r.mortgage
			});
			rows.push(
				{
					label: 'Cash on cash',
					value: open ? formatValue(cashOnCash, 'percent') : '0%',
					back: true
				},
				{
					label: `Cash flow (${money(open ? r.cashFlow * 12 : 0)}/yr)`,
					value: money(open ? r.cashFlow : 0),
					per: '/mo',
					down: open && r.cashFlow < 0,
					lead: true
				},
				{ label: 'Total ROI', value: open ? formatValue(total, 'percent') : '0%' },
				{ label: 'Cap rate', value: open ? formatValue(capRate, 'percent') : '0%' }
			);
			return rows;
		}
		const summary = (() => {
			try {
				return open ? current.run(values) : null;
			} catch {
				return null;
			}
		})();
		const back = open ? returnOf(methodId) : null;
		rows.push(
			{
				label: back?.label ?? (methodId === 'flip' ? 'ROI' : 'Cash on cash'),
				value: back ? formatValue(back.value, 'percent') : '0%',
				back: true
			},
			{
				label: summary?.label ?? 'Result',
				value: summary ? formatValue(summary.value, summary.format) : '$0',
				per: summary?.per ?? '',
				down: summary?.value < 0,
				lead: true
			}
		);
		if (open && FIELDS.some((f) => f.key === 'rent') && capRateText)
			rows.push({
				label: 'Cap rate',
				value: capRateText.replace(' cap rate', '')
			});
		return rows;
	});
	const listReturn = $derived(needsNow(missing, current.fields).length ? null : returnOf(methodId));
	const listLead = $derived(listStats.find((s) => s.lead));
	const listLine = $derived(
		[
			listLead.label,
			...listStats
				.filter((s) => !s.lead && !(s.back && listReturn))
				.map((s) => `${s.value} ${s.label}`)
		].join(' · ')
	);
	const summaryFigure = $derived(
		summaryNow ? formatValue(summaryNow.value, summaryNow.format) : ''
	);

	const nextField = $derived(missing[0] ?? null);

	$effect(() => {
		calcFocus.active = working && mobile && padOpen && !asList;
		return () => (calcFocus.active = false);
	});

	let methodsEl = $state();

	$effect(() => {
		if (!mobile || !working || !padOpen || !methodsEl || asList) return;
		const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
		untrack(() => methodsEl.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }));
	});

	let quickEl = $state();

	$effect(() => {
		if (!quickEl) return;
		const fitPadToViewport = () => {
			const pad = quickEl.querySelector(':scope > .quick__pad');
			const header = document.querySelector('.site-header--desktop');
			const headerBottom = header ? header.getBoundingClientRect().bottom : 0;
			quickEl.style.setProperty('--quick-header-bottom', `${Math.max(0, headerBottom)}px`);
			if (!pad) return;
			const sameRow = quickEl.querySelector(':scope > .quick__numbers') ?? pad;
			const padTop = sameRow.getBoundingClientRect().top + window.scrollY;
			quickEl.style.setProperty('--quick-pad-top', `${padTop}px`);
		};
		fitPadToViewport();
		const observer = new ResizeObserver(fitPadToViewport);
		observer.observe(document.body);
		window.addEventListener('resize', fitPadToViewport);
		return () => {
			observer.disconnect();
			window.removeEventListener('resize', fitPadToViewport);
		};
	});

	function openMethod(id) {
		selectMethod(id);
	}

	const view = $derived.by(() => {
		if (!sheetId) return null;
		if (sheetId === calculator.id) {
			return {
				current: true,
				good,
				headline,
				lead,
				figure: `${up ? '' : '−'}${money(Math.abs(r.cashFlow))}`,
				per: '/mo',
				score: `Deal score ${score.total} of 100`,
				reasons
			};
		}
		const method = methods.find((m) => m.id === sheetId);
		const summary = outcomes[sheetId]?.summary;
		if (!method || !summary) return null;
		const coc = cashOnCashOf(method.calc);
		const works = summary.up;
		return {
			current: false,
			id: method.id,
			good: works,
			headline: works
				? `${method.name} works for this deal.`
				: `${method.name} doesn’t work for this deal.`,
			lead: summary.note ?? '',
			figure: formatValue(summary.value, summary.format),
			per: summary.per ?? '',
			score: summary.label,
			reasons: (summary.rows ?? [])
				.filter((row) => (row.value ?? row.amount) != null)
				.map((row, i) => ({
					key: `${row.label}${i}`,
					title: row.label,
					detail: formatValue(row.value ?? row.amount, row.format ?? 'money'),
					ok: null
				}))
				.concat(
					coc
						? [
								{
									key: 'coc',
									title: coc.label,
									detail: `${formatValue(coc.value, 'percent')} on the cash you put in.`,
									ok: null
								}
							]
						: []
				)
				.concat(
					capRateText
						? [
								{
									key: 'cap',
									title: 'Cap rate',
									detail: `${capRateText}, before the loan.`,
									ok: null
								}
							]
						: []
				)
		};
	});

	$effect(() => {
		if (!sheetId || rained || !untrack(() => view?.good)) return;
		rained = true;
		moneyRain();
	});

	onMount(() => {
		const query = matchMedia('(max-width: 1023px)');
		const sync = () => (mobile = query.matches);
		sync();
		query.addEventListener('change', sync);
		return () => query.removeEventListener('change', sync);
	});

	function shown(f) {
		const raw = values[f.key];
		const times = isYearly(f) ? 12 : 1;
		const suffix = isYearly(f) ? '/yr' : f.suffix;
		if (f.options) return f.options.find((o) => o.value === String(raw))?.label ?? '';
		if (f.key === 'tax' && raw === '' && !f.guess) return `${money(r.tax * times)}${suffix}`;
		if (f.key === 'ins' && raw === '' && !f.guess) return `${money(r.ins * times)}${suffix}`;
		if (f.key === 'down') return `${downPercent}% · ${money(cashIn)}`;
		if ((raw === '' || raw == null) && f.guess) {
			const g = f.guess(values);
			return f.prefix === '$'
				? `${money(g * times)}${suffix}`
				: `${Math.round(g * 100) / 100}${f.suffix}`;
		}
		if ((raw === '' || raw == null) && f.optional && f.placeholder && times > 1)
			return `${money((Number(cleanNumber(f.placeholder)) || 0) * times)}${suffix}`;
		if ((raw === '' || raw == null) && f.optional && f.placeholder)
			return `${f.prefix === '$' ? '$' : ''}${f.placeholder}${f.suffix}`;
		if (f.prefix === '$') return `${money((Number(raw) || 0) * times)}${suffix}`;
		return `${raw || 0}${f.suffix}`;
	}

	function display(f) {
		const raw = typedText(f) || '';
		if (f.key === 'down' && downUnit === 'dollars')
			return `$${Number(downCash || 0).toLocaleString('en-US')}${raw ? ` · ${raw}%` : ''}`;
		if (f.options) return f.options.find((o) => o.value === String(raw))?.label ?? raw;
		if (!raw && (f.key === 'tax' || f.key === 'ins' || f.guess)) return shown(f);
		if (!raw && f.optional && f.placeholder) return shown(f);
		if (!raw) return f.prefix === '$' ? '$0' : `0${f.suffix}`;
		if (f.prefix === '$') {
			const [whole, part] = raw.split('.');
			return `$${Number(whole || 0).toLocaleString('en-US')}${part !== undefined ? `.${part}` : ''}`;
		}
		return `${raw}${f.suffix}`;
	}

	const DOWN_UNITS = [
		{ id: 'percent', label: '%' },
		{ id: 'dollars', label: '$' }
	];
	let downUnit = $state('percent');
	let downCash = $state('');

	function setDownUnit(unit) {
		downUnit = unit;
		const price = Number(values.price) || 0;
		downCash = has('down') && price ? String(Math.round((price * Number(values.down)) / 100)) : '';
	}

	function typeDownCash(key) {
		let next = downCash;
		if (key === 'del') next = next.slice(0, -1);
		else if (key !== '.' && next.length < 9) next = next === '0' ? key : next + key;
		downCash = next;
		const price = Number(values.price) || 0;
		values = {
			...values,
			down: next && price ? String(Math.round((Number(next) / price) * 100 * 100) / 100) : ''
		};
	}

	let resetArmed = $state(false);
	let resetTimer;

	function clearField() {
		keyClick();
		pingKey += 1;
		values = { ...values, [active]: '' };
	}

	function resetAll() {
		keyClick();
		if (!resetArmed) {
			resetArmed = true;
			clearTimeout(resetTimer);
			resetTimer = setTimeout(() => (resetArmed = false), 3000);
			return;
		}
		clearEverything();
	}

	function clearEverything() {
		clearTimeout(resetTimer);
		resetArmed = false;
		finished = false;
		values = Object.fromEntries(calculator.steps.map((st) => [st.key, st.default ?? '']));
		boxPer = {};
		sheetId = '';
		fix = null;
		dealId = '';
		dealAddress = '';
		title = '';
		message = '';
		active = FIELDS[0].key;
	}

	function press(key) {
		finished = false;
		pingKey += 1;
		const current = typedText(field);
		if (field.options || (key === 'del' && current === '')) return;
		keyClick();
		if (active === 'down' && downUnit === 'dollars') {
			assumed = '';
			typeDownCash(key);
			return;
		}
		const fresh = assumed === active;
		assumed = '';
		if (fresh && key === 'del') {
			values = { ...values, [active]: '' };
			return;
		}
		let next = fresh ? '' : current;
		if (key === 'del') next = next.slice(0, -1);
		else if (key === '.') next = field.decimal && !next.includes('.') ? `${next || '0'}.` : next;
		else if (next.replace('.', '').length < 8) next = next === '0' ? key : next + key;
		if (expenseKeys.includes(active)) boxPer = { ...boxPer, [active]: perOf(field) };
		if (isYearly(field)) {
			yearTyped = { key: active, text: next, month: toMonth(next) };
			next = yearTyped.month;
		}
		values = { ...values, [active]: next };
	}

	function onkeydown(event) {
		if (asList) return;
		if (event.target.closest?.('input, textarea, select, [contenteditable]')) return;
		if (event.metaKey || event.ctrlKey || event.altKey) return;
		if (/^[0-9]$/.test(event.key)) press(event.key);
		else if (event.key === '.') press('.');
		else if (event.key === 'Backspace') press('del');
		else if (event.key === 'Enter') move(1);
		else if (event.key === 'ArrowDown') {
			if (canMove) jump(1);
		} else if (event.key === 'ArrowUp') jump(-1);
		else if (event.key === 'ArrowRight' && addressSet && !document.querySelector('dialog[open]'))
			stepMethod(1);
		else if (event.key === 'ArrowLeft' && addressSet && !document.querySelector('dialog[open]'))
			stepMethod(-1);
		else return;
		event.preventDefault();
	}

	function stepMethod(by) {
		const at = methods.findIndex((m) => m.id === methodId);
		const next = methods[(at + by + methods.length) % methods.length];
		pingKey += 1;
		selectMethod(next.id);
		tick().then(() =>
			document
				.querySelector('.quick__chip--on')
				?.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' })
		);
	}

	async function editAddress() {
		finished = false;
		padOpen = true;
		await morphPad(() => (addressSet = false));
		await tick();
		document.querySelector('.quick__address')?.focus({ preventScroll: true });
	}

	function jump(by) {
		if (by < 0 && index === 0) {
			editAddress();
			return;
		}
		edit(order[Math.max(0, Math.min(order.length - 1, index + by))].key);
	}

	function guessFor(f) {
		if (f.options) return '';
		if (f.guess) return '';
		if (f.key === 'tax') return String(Math.round(r.tax));
		if (f.key === 'ins') return String(Math.round(r.ins));
		return f.optional && f.placeholder ? String(f.placeholder) : '';
	}

	const saved = $derived(isSaved(current, values));

	function createDealCard() {
		runNumbers();
		if (ready) keepDeal();
	}

	function runNumbers() {
		keyClick();
		fix = null;
		runs += 1;
		if (!ready) {
			warning();
			edit(missing[0].key);
			if (asList) document.getElementById(inputId(missing[0].key))?.focus();
			return;
		}
		finished = true;
		padOpen = false;
		showResult();
	}

	async function move(by) {
		if (by > 0 && !canMove) {
			pingKey += 1;
			warning();
			return;
		}
		if (by > 0 && !has(field.key) && suggests(field)) {
			const kept = field.guess ? field.guess(values) : estimates[field.key];
			if (Number.isFinite(Number(kept)))
				values = {
					...values,
					[field.key]: String(field.decimal ? Math.round(kept * 100) / 100 : Math.round(kept))
				};
		}
		if (by > 0 && nextEmpty) {
			edit(nextEmpty.key);
			return;
		}
		if (by > 0) {
			await tick();
			if (ready) {
				keyClick();
				showReceipt();
			} else edit(missing[0].key);
			return;
		}
		jump(by);
	}
</script>

<svelte:window {onkeydown} />

{#snippet maximize()}
	<span class="quick__max">
		<Button variant="tint" size="compact" onclick={() => (maximized = true)}
			><Icon name="fullscreen" size={16} /> Maximize</Button
		>
		<span class="quick__meta">See this deal in every calculator</span>
	</span>
{/snippet}

{#snippet listResults()}
	<div class="quick__list-top">
		<span class="quick__big quick__big--list" class:quick__big--down={listLead.down}
			>{listLead.value}<span class="quick__per">{listLead.per}</span></span
		>
		{@render returnBox(listReturn)}
	</div>
	<span class="quick__change">{listLine}</span>
{/snippet}

{#snippet spaceValue()}
	{#if addedSpace}
		<div class="quick__space">
			<Button
				variant="tint"
				size="small"
				aria-expanded={equityOpen}
				onclick={() => (equityOpen = !equityOpen)}
				><span class="quick__chev" class:quick__chev--up={equityOpen}
					><Icon name="chevron-down" size={16} /></span
				>
				{equityOpen ? 'Hide' : 'See'} forced equity</Button
			>
			{#if equityOpen}
				<DealPrompt
					icon="growth"
					title="Could add about {money(addedSpace.value)} in value"
					note="Roughly {money(addedSpace.low)} to {money(
						addedSpace.high
					)}: {addedSpace.added.toLocaleString(
						'en-US'
					)} sq ft at half to three quarters of the {money(
						addedSpace.perSqft
					)} a square foot this house is worth on its {addedSpace.basis}. Finished basements, attics and garages usually sell for less than the main floor."
					label="Price the work"
					href={rehabHref(methodId, values, address)}
				/>
			{/if}
		</div>
	{/if}
{/snippet}

{#snippet returnBox(stat = returnStat)}
	{#if stat}
		<span class="quick__return" class:quick__return--down={stat.value < 0}>
			<b>{formatValue(stat.value, 'percent')}</b>
			<span class="quick__return-words">
				<span class="quick__return-label">{stat.label}</span>
				<span class="quick__return-detail">{stat.detail}</span>
			</span>
		</span>
	{/if}
{/snippet}

{#snippet david(good)}
	<img
		class="quick__david"
		src={good ? '/brand/david-happy.png' : '/brand/david-unhappy.png'}
		alt={good ? 'David gives this deal a thumbs up' : 'David gives this deal a thumbs down'}
		width="160"
		height="160"
	/>
{/snippet}

{#snippet makeWork(size)}
	<Button variant="primary" {size} onclick={() => fixDeal?.launch()}
		><span class="quick__logo" aria-hidden="true"
			><Logo kind="mark" size={size === 'large' ? 24 : 20} /></span
		> Make it work!</Button
	>
{/snippet}

{#snippet bigFix()}
	{#if offersFix}
		<span class="quick__fix">{@render makeWork('large')}</span>
	{/if}
{/snippet}

{#snippet resultFigure()}
	{#if ready && !isCash && summaryNow}
		<span class="quick__headline">
			<span class="quick__big" class:quick__big--down={summaryNow.value < 0}
				><FlipNumber text={summaryFigure} /><span class="quick__per">
					{summaryNow.per ?? ''}</span
				></span
			>
			{@render david(summaryNow.value >= 0)}
			{@render bigFix()}
		</span>
		{#if !chartBanner}
			<span class="quick__change" class:quick__up={summaryNow.up}>
				<FlipNumber
					text={[summaryNow.label, summaryNow.note, capRateText].filter(Boolean).join(' · ')}
				/>
			</span>
		{/if}
	{:else if ready}
		<span class="quick__headline">
			<span class="quick__big" class:quick__big--down={!up}
				><FlipNumber text="{up ? '' : '−'}{money(Math.abs(r.cashFlow))}" /><span class="quick__per">
					/mo</span
				></span
			>
			{@render david(up)}
			{@render bigFix()}
		</span>
		{#if !chartBanner}
			<span class="quick__change" class:quick__up={up}>
				<FlipNumber
					text={[`${up ? '+' : '−'}${money(Math.abs(r.cashFlow * 12))} a year`, capRateText]
						.filter(Boolean)
						.join(' · ')}
				/>
			</span>
		{/if}
	{:else}
		<span class="quick__big"><FlipNumber text="$0" /><span class="quick__per"> /mo</span></span>
	{/if}
{/snippet}

{#snippet padBody()}
	{#if !addressSet}
		<span class="quick__pad-label">Where is it?</span>
		<h2 class="quick__ask">Property address</h2>
		<input
			class="quick__address"
			type="text"
			autocomplete="street-address"
			aria-label="Property address"
			placeholder="123 Main St, Cleveland, OH 44102"
			bind:value={address}
			onkeydown={(event) => {
				if (event.key === 'Enter' && address.trim()) continueFromAddress();
			}}
		/>
		<span class="quick__or" aria-hidden="true">or</span>
		<button
			type="button"
			class="quick__chip quick__locate"
			disabled={locating}
			onclick={useMyLocation}
		>
			<Icon name="pin" size={18} />
			{locating ? 'Finding you' : 'Use my location'}
		</button>
		{#if locationNote}<span class="quick__meta" role="status">{locationNote}</span>{/if}
		<div class="quick__pad-actions">
			<Button variant="outline" onclick={skipAddress}>Skip</Button>
			<Button variant="secondary" disabled={!address.trim()} onclick={continueFromAddress}
				>Continue</Button
			>
		</div>
	{:else}
		<span class="quick__pad-label">{field.name}{isYearly(field) ? ' per year' : ''}</span>
		<span
			class="quick__pad-value"
			class:quick__pad-value--empty={!has(field.key) || assumed === field.key}
			><FlipNumber text={display(field)} />{#if !field.options}<span
					class="quick__caret"
					aria-hidden="true"
				></span>{/if}</span
		>
		{#if field.key === 'down'}
			<div class="quick__down-unit">
				<SegmentedControl
					label="Down payment as"
					size="small"
					options={DOWN_UNITS}
					active={downUnit}
					onchange={setDownUnit}
				/>
			</div>
		{/if}
		{#if expenseKeys.includes(field.key)}
			<div class="quick__down-unit">
				<SegmentedControl
					label="{field.name} per"
					size="small"
					options={PERIODS}
					active={perOf(field)}
					onchange={(next) => setBoxPer(field, next)}
				/>
			</div>
		{/if}
		{#if zeroBlocked}
			<span class="quick__pad-warn" role="status">{field.name} can’t be 0.</span>
		{:else}
			<span class="quick__pad-hint">{field.hint}</span>
		{/if}
		{#if field.breakdown && !has(field.key)}
			{@const parts = field.breakdown(values)}
			{@const total = parts.reduce((sum, p) => sum + p.amount, 0)}
			{#if total > 0}
				<div class="quick__suggest">
					<ul>
						{#each parts as part (part.label)}
							<li>
								<span>{part.label}</span><b>{money(part.amount * (isYearly(field) ? 12 : 1))}</b>
							</li>
						{/each}
					</ul>
					<Button
						variant="tint"
						size="small"
						onclick={() => (values = { ...values, [field.key]: String(Math.round(total)) })}
						>Use {money(total * (isYearly(field) ? 12 : 1))}</Button
					>
				</div>
			{/if}
		{/if}
		{#if field.key === 'rehab' && REHAB_FOR[methodId]}
			<div class="quick__rehab">
				<Button variant="tint" size="small" href={rehabHref(methodId, values, address)}>
					<Icon name="receipt" size={16} />{has('rehab')
						? 'Price it room by room'
						: 'Not sure? Walk me through it'}
				</Button>
			</div>
		{/if}
		{#if field.options}
			<div class="quick__options" role="radiogroup" aria-label={field.name}>
				{#each field.options as o (o.value)}
					<button
						type="button"
						role="radio"
						class="quick__option"
						aria-checked={String(values[field.key]) === o.value}
						onclick={() => {
							values = { ...values, [field.key]: o.value };
							tick().then(() => move(1));
						}}>{o.label}</button
					>
				{/each}
			</div>
		{:else}
			<div class="quick__keys">
				{#each KEYS as key (key)}
					<button
						type="button"
						class="quick__key"
						aria-label={key === 'del' ? 'Delete' : key === '.' ? 'Decimal point' : key}
						disabled={key === '.' && !field.decimal}
						onclick={() => press(key)}
					>
						{key === 'del' ? '‹' : key}
					</button>
				{/each}
			</div>
		{/if}
		<div class="quick__pad-actions">
			<Button variant="outline" disabled={index === 0} onclick={() => move(-1)}>Back</Button>
			<Button variant="secondary" disabled={!canMove} onclick={() => move(1)}
				>{completes || (index === order.length - 1 && ready) ? 'Deal receipt' : 'Next'}</Button
			>
		</div>
		<div class="quick__reset">
			<Button variant="ghost" size="small" disabled={!has(active)} onclick={clearField}
				>Clear</Button
			>
			<Button variant={resetArmed ? 'destructive' : 'ghost'} size="small" onclick={resetAll}
				>{resetArmed ? 'Tap again to reset' : 'Reset all'}</Button
			>
		</div>
	{/if}
{/snippet}

{#snippet methodChips()}
	<div class="quick__chips rt-bleed" role="radiogroup" aria-label="Deal method" use:dragScroll>
		{#each methods as m (m.id)}
			<button
				type="button"
				role="radio"
				aria-checked={m.id === methodId}
				class="quick__chip"
				class:quick__chip--on={m.id === methodId}
				title={outcomes[m.id].state === 'idle' && outcomes[m.id].needs.length
					? `Needs ${lowerLabel(outcomes[m.id].needs.join(', '))}`
					: undefined}
				onclick={() => {
					pingKey += 1;
					openMethod(m.id);
				}}
			>
				<span class="quick__chip-icon" aria-hidden="true"><Icon name={m.icon} size={18} /></span>
				{m.name}
			</button>
		{/each}
	</div>
{/snippet}

<div
	class="quick"
	bind:this={quickEl}
	class:quick--intro={!working && !asList}
	class:quick--working={working}
	class:quick--list={asList}
	class:quick--ready={ready}
	class:quick--sheet-open={working && padOpen && !asList}
>
	<nav class="quick__methods" aria-label="Calculators" bind:this={methodsEl}>
		{@render methodChips()}
	</nav>
	<div class="quick__display">
		<SegmentedControl
			label="Display"
			options={DISPLAYS}
			active={showAs}
			onchange={chooseDisplay}
			fit
		/>
	</div>
	<section class="quick__numbers" aria-label="Calculator">
		{#if asList}
			<QuickList
				fields={FIELDS}
				groups={current.fields ?? []}
				loan={loanNow}
				results={listResults}
				{expenseKeys}
				bind:per={expensesPer}
				bind:boxPer
				bind:values
				bind:address
			/>
		{:else}
			<ul class="quick__rows">
				<li>
					<button
						type="button"
						class="quick__row"
						class:quick__row--on={!addressSet}
						aria-pressed={!addressSet}
						onclick={editAddress}
					>
						<span class="quick__row-name">Address</span>
						<span class="quick__row-end">
							{#if !addressSet}<span class="quick__editing">Editing</span>{/if}
							<span class="quick__row-value quick__row-value--clip"
								>{address.trim() || (addressSet ? 'Add it' : '')}</span
							>
						</span>
						{#if !addressSet}
							{#key pingKey}<span class="quick__ping" aria-hidden="true"></span>{/key}
						{/if}
					</button>
				</li>
				{#each FIELDS as f (f.key)}
					{#if groupStarts[f.key]}
						<li class="quick__group">
							<h3>
								{groupStarts[f.key].label}
								{#if groupStarts[f.key].loan}
									<a
										class="quick__loan-help"
										href={loanOfficer.href}
										target="_blank"
										rel="noopener"
										aria-label="Review my loan options with a licensed loan officer"
									>
										<Icon name="help" size={16} />
										<span class="quick__loan-tip" role="tooltip"
											>Review my loan options with a licensed loan officer</span
										>
									</a>
								{/if}
							</h3>
							{#if groupStarts[f.key].label === 'Expenses' && expenseKeys.length}
								<SegmentedControl
									size="small"
									label="Expenses per"
									options={PERIODS}
									active={expensesPer}
									onchange={(next) => {
										boxPer = keptBoxes(boxPer, values);
										expensesPer = next;
									}}
								/>
							{:else if groupStarts[f.key].help}
								<span
									class="quick__loan-help quick__group-help"
									role="img"
									aria-label={groupStarts[f.key].help}
								>
									<Icon name="help" size={16} />
									<span class="quick__loan-tip quick__loan-tip--end" role="tooltip"
										>{groupStarts[f.key].help}</span
									>
								</span>
							{:else if groupStarts[f.key].note}<span>{groupStarts[f.key].note}</span>{/if}
						</li>
					{/if}
					<li class="quick__item" class:quick__item--half={HALF_KEYS.has(f.key)}>
						<div
							class="quick__box"
							class:quick__box--per={hasToggle(f)}
							class:quick__box--year={hasToggle(f) && isYearly(f)}
						>
							<button
								type="button"
								class="quick__row"
								class:quick__row--half={HALF_KEYS.has(f.key)}
								class:quick__row--filled={has(f.key)}
								class:quick__row--on={f.key === editingKey}
								aria-pressed={f.key === editingKey}
								onclick={() => pick(f.key)}
							>
								<span class="quick__row-name" class:quick__row-name--add={isAdd(f)}>{f.name}</span>
								<span class="quick__row-end">
									{#if f.key === editingKey}{#key pingKey}<span class="quick__editing">Editing</span
											>{/key}{/if}
									{#if f.key === 'down'}
										<span class="quick__down">
											<span class="quick__down-part">
												<b>{downPercent}%</b>
												<span class="quick__meta">of the price</span>
											</span>
											<span class="quick__down-part quick__down-part--cash">
												<b>{money(cashIn)}</b>
											</span>
										</span>
									{:else if !isAdd(f)}
										<span
											class="quick__row-value"
											class:quick__row-value--rent={/^(rent|mtrRent|unitRent\d+)$/.test(f.key)}
											class:quick__row-value--guess={(!has(f.key) || assumed === f.key) &&
												f.key !== 'down' &&
												!f.options &&
												(f.guess ||
													f.key === 'tax' ||
													f.key === 'ins' ||
													(f.optional && f.placeholder))}
											>{hasToggle(f)
												? amountOnly(f)
												: f.key === editingKey
													? display(f)
													: shown(f)}</span
										>
									{/if}
								</span>
								{#if f.key === editingKey}
									{#key pingKey}<span class="quick__ping" aria-hidden="true"></span>{/key}
								{/if}
							</button>
							{#if hasToggle(f)}
								<div class="quick__box-per">
									<Button
										variant="ghost"
										size="small"
										aria-label="{f.name} is {perOf(f) === 'year'
											? 'yearly. Make it monthly'
											: 'monthly. Make it yearly'}"
										onclick={() => setBoxPer(f, perOf(f) === 'year' ? 'month' : 'year')}
										>/{perOf(f) === 'year' ? 'yr' : 'mo'}</Button
									>
								</div>
							{/if}
						</div>
						{#if has(f.key) && !isAdd(f)}
							<button
								type="button"
								class="quick__chip quick__clear"
								aria-label="Clear {f.name}"
								onclick={() => clearRow(f.key)}
							>
								Clear
							</button>
						{/if}
					</li>
					{#if f.key === 'arv'}
						<li class="quick__item">
							<SalePriceHelp bind:values {address} />
						</li>
					{/if}
					{#if f.key === 'rehab' && REHAB_FOR[methodId]}
						<li class="quick__item">
							<DealPrompt
								icon="receipt"
								title={has('rehab')
									? 'Want a closer rehab number?'
									: 'Not sure what the rehab costs?'}
								note="Price it room by room in the Rehab estimator. Your total comes back into this box."
								label="Open the Rehab estimator"
								href={rehabHref(methodId, values, address)}
							/>
						</li>
					{/if}
					{#if f.key === loanEnd && loanNow}
						<li class="quick__item">
							<div class="quick__row quick__row--total">
								<span class="quick__row-name"
									>Mortgage{#if loanNow.interestOnly}<span class="quick__meta">
											Interest only</span
										>{:else if loanNow.pmi > 0}<span class="quick__meta">
											Includes {money(loanNow.pmi)} PMI</span
										>{/if}</span
								>
								<span class="quick__row-value"
									>{money(loanNow.payment + (loanNow.pmi || 0))}/mo</span
								>
							</div>
						</li>
						<li class="quick__item">
							<a class="quick__lo" href={loanOfficer.href} target="_blank" rel="noopener sponsored">
								<img src={loanOfficer.logo} alt={loanOfficer.logoAlt} />
								<span class="quick__lo-words">
									<b>Connect with a licensed loan officer</b>
									<span>Review your options, improve your deal</span>
								</span>
								<Icon name="chevron-right" size={16} />
							</a>
						</li>
					{/if}
				{/each}
			</ul>
		{/if}
		<TodaysRate calculator={current} bind:values />
		{#if addressSet || asList}
			<div class="quick__run">
				{#if asList}{@render spaceValue()}{/if}
				{#if totalExpenses !== null && !asList}
					<div class="quick__row quick__row--total">
						<span class="quick__row-name"
							>Total expenses<span class="quick__meta">Mortgage and every other bill</span></span
						>
						<span class="quick__row-value">{money(totalExpenses)}/mo</span>
					</div>
				{/if}
				{#if !asList}<Button variant="primary" onclick={runNumbers}>Run the numbers</Button>{/if}
				<div class="quick__card-actions">
					{#if saved}
						<Button variant="tint" size="small" href={savedHref()}
							><Icon name="arrow-right" size={16} /> See your deal card</Button
						>
					{:else}
						<Button variant="tint" size="small" onclick={createDealCard}
							><Icon name="plus" size={16} /> {cardLabel}</Button
						>
					{/if}
					{#if ready}
						<Button variant="tint" size="small" onclick={showReceipt}
							><Icon name="receipt" size={16} /> Print deal receipt</Button
						>
					{/if}
					{#if asList && offersFix}
						{@render makeWork('compact')}
					{/if}
				</div>
			</div>
		{/if}
	</section>

	<section class="quick__top" aria-live="polite">
		{#if title || !isCash}
			<div class="quick__who">
				<span class="quick__stack">
					{#if title}<h1>{title}</h1>{/if}
					{#if title && address.trim()}<span class="quick__sub">{address.trim()}</span>{/if}
					{#if !isCash}<span class="quick__heading">{current.name}</span>{/if}
				</span>
			</div>
		{/if}
		<ResultChart
			{ready}
			missing={missing.map((f) => f.name)}
			bars={chartBars}
			mode={barMode}
			facts={barFacts}
			pick={rentalBest}
			pickLocked={!pickOpen}
			freeLooks={FREE_LOOKS}
			onunlock={() => openPlans()}
			units={unitRents}
			banner={chartBanner?.hidden ? null : chartBanner}
			{series}
			years={horizon}
			{horizons}
			onhorizon={(next) => (horizon = next)}
			bind:selected={compared}
			loading={!history && !historyError}
			error={historyError}
			view={chartView}
			brief={asList}
			receiptOut={printRuns > 0}
			bind:stage={chartStage}
			focus={methodId}
		>
			{#snippet beside()}
				{#if printRuns}
					<DealReceipt
						calculator={current}
						{values}
						title={title || address}
						runs={printRuns}
						label={cardLabel}
						onsave={() => keepDeal()}
					/>
				{/if}
			{/snippet}
			{#snippet bubble()}
				{@render returnBox()}
				{@render spaceValue()}
			{/snippet}
			{#snippet figure()}
				{@render resultFigure()}
			{/snippet}
		</ResultChart>
		<DealNext good={ready && resultGood} title={dealNextTitle} />
	</section>

	{#if ideas.length || ready || fixing}
		<section class="quick__ideas" aria-label="Ways to improve">
			{#if ready || fixing}
				{#key current.id}
					<FixDeal
						bind:this={fixDeal}
						calculator={current}
						bind:values
						{ready}
						{elite}
						{runs}
						startsElsewhere
					/>
				{/key}
			{/if}
			{#if ideas.length}
				<h2 class="quick__ideas-title">Ways to improve</h2>
				<ul class="quick__rows">
					{#each ideas as idea (idea.key)}
						<li>
							<button type="button" class="quick__row quick__idea" onclick={() => applyIdea(idea)}>
								<span class="quick__idea-text">
									<b>{idea.title}</b>
									<span class="quick__meta">{idea.detail}</span>
								</span>
								<span class="quick__idea-use">Use</span>
							</button>
						</li>
					{/each}
				</ul>
			{/if}
			{#if ready}
				<div class="quick__funnel">
					<AddToFunnel calculator={current} {values} label={cardLabel} onsave={() => keepDeal()} />
				</div>
			{/if}
			{#if ready}
				<div class="quick__views">
					{@render maximize()}
					{#if canSwitchChart && asList}
						<Button
							variant="tint"
							size="small"
							aria-pressed={chartView === 'lines'}
							onclick={() => switchChart(chartView === 'lines' ? 'bars' : 'lines')}
							>{chartView === 'lines' ? 'Hide over time' : 'Over time'}</Button
						>
					{:else if canSwitchChart}
						<SegmentedControl
							size="small"
							label="Chart style"
							options={[
								{ id: 'bars', label: 'Breakdown' },
								{ id: 'lines', label: 'Over time' }
							]}
							active={chartView}
							onchange={switchChart}
						/>
					{/if}
				</div>
			{/if}
		</section>
	{/if}

	<Sheet bind:open={maximized} placement="center" label="Every calculator">
		<div class="quick__max-sheet">
			<SheetHeader title="This deal in every calculator" onclose={() => (maximized = false)} />
			{#if member}
				<div class="quick__max-list">
					{#each everyResult as row, i (row.id)}
						<ListRow
							title={row.name}
							sub={row.state === 'idle'
								? row.needs.length
									? `Needs ${lowerLabel(row.needs.join(', '))}`
									: 'Not run yet'
								: row.label}
							amount={row.figure}
							amountSub={row.ret
								? `${formatValue(row.ret.value, 'percent')} ${row.ret.label === 'ROI' ? 'ROI' : 'cash-on-cash'}`
								: ''}
							amountTone={row.ret ? (row.ret.value < 0 ? 'quiet' : 'up') : 'quiet'}
							divider={i < everyResult.length - 1}
							onclick={() => pickMethod(row.id)}
						>
							{#snippet leading()}
								<span class="quick__max-icon quick__max-icon--{row.state}"
									><Icon name={row.icon} size={18} /></span
								>
							{/snippet}
						</ListRow>
					{/each}
				</div>
			{:else}
				<p>
					Maximize shows this deal in every calculator at once: cash flow, BRRRR, flip, house hack,
					short-term, mid-term, Section 8 and DSCR. It’s part of RealTalk Plus.
				</p>
				<Button variant="primary" onclick={() => openPlans()}>See RealTalk Plus</Button>
			{/if}
		</div>
	</Sheet>

	{#if asList}{:else if mobile && working}
		<Sheet modal={false} tone="wash" label="Edit numbers" bind:open={padOpen}>
			<span class="quick__close">
				<Button
					variant="outline"
					size="compact"
					shape="circle"
					aria-label="Close"
					onclick={() => (padOpen = false)}><Icon name="x" size={20} /></Button
				>
			</span>
			<div class="quick__pad quick__pad--in-sheet">
				{@render padBody()}
			</div>
		</Sheet>
	{:else}
		<section class="quick__pad" aria-label={addressSet ? `Edit ${field.name}` : 'Where is it'}>
			{@render padBody()}
		</section>
	{/if}
	{#if working && !asList && !padOpen && nextField}
		<button
			type="button"
			class="quick__live"
			onclick={() => pick(nextField.key)}
			out:fade={{ duration: 240 }}
		>
			<span class="quick__live-label">Add {lowerLabel(nextField.name)}</span>
			<b>{display(nextField)}</b>
		</button>
	{/if}
</div>

<Sheet label="Pick the spot" bind:open={mapOpen}>
	<div class="quick__map-sheet">
		<h2>Pick the spot</h2>
		<p class="quick__sheet-lead">Move the map until the pin is on the property.</p>
		<div class="quick__map">
			<ImmersiveMap
				camera={{ lat: mapCenter.lat, lon: mapCenter.lon, zoom: 3.6, bearing: 0, pitch: 0 }}
				globe={false}
				terrain={false}
				buildings={false}
				label="Map to pick the property location"
				oncamerachange={(c) => (mapCenter = { lat: c.lat, lon: c.lon })}
			/>
			<span class="quick__map-pin" aria-hidden="true"><Icon name="pin" size={36} /></span>
		</div>
		<div class="quick__sheet-actions quick__sheet-actions--stack">
			<Button variant="outline" onclick={() => (mapOpen = false)}>Type it instead</Button>
			<Button variant="primary" disabled={mapResolving} onclick={useMapSpot}
				>{mapResolving ? 'Finding it' : 'Use this spot'}</Button
			>
		</div>
	</div>
</Sheet>

<Sheet
	label="Deal result"
	bind:open={
		() => !!view,
		(next) => {
			if (!next) {
				sheetId = '';
				naming = false;
			}
		}
	}
>
	{#if view && naming}
		<div
			class="quick__sheet-body quick__sheet-body--full quick__sheet-body--good"
			class:quick__sheet-body--fading={fading}
		>
			<h2>Name it</h2>
			<p class="quick__sheet-lead">It goes to Analyze in your Deal funnel, like this.</p>
			<Surface tone="well" padded={false} style="align-self: stretch">
				<div class="quick__preview">
					<b>{draftName.trim() || 'Untitled deal'}</b>
					<span class="quick__meta">{address.trim() || 'No location yet'}</span>
					<span class="quick__preview-line"
						><span>{current.name}</span><span class="quick__preview-value"
							>{view.figure}{view.per}</span
						></span
					>
				</div>
			</Surface>
			<input
				class="quick__address quick__name"
				aria-label="Deal name"
				placeholder="Name this deal"
				bind:value={draftName}
				onkeydown={(event) => event.key === 'Enter' && confirmName()}
			/>
			<div class="quick__sheet-actions">
				<Button variant="outline" onclick={() => (naming = false)}>Back</Button>
				<Button variant="primary" disabled={!draftName.trim()} onclick={confirmName}
					>Add to Deal funnel</Button
				>
			</div>
		</div>
	{:else if view}
		<span class="quick__close quick__close--result">
			<Button
				variant="tertiary"
				size="compact"
				shape="circle"
				aria-label="Close"
				onclick={closeResult}><Icon name="x" size={20} /></Button
			>
		</span>
		<div
			class="quick__sheet-body quick__sheet-body--full quick__sheet-body--result quick__sheet-body--{view.good
				? 'good'
				: 'bad'}"
			class:quick__sheet-body--fading={fading}
		>
			<span class="quick__sheet-badge" aria-hidden="true">
				<Icon name={view.good ? 'check' : 'shield-warning'} size={28} stroke={2.4} />
			</span>
			<h2 id="quick-result-title">{view.headline}</h2>
			{#if view.lead}<p class="quick__sheet-lead">{view.lead}</p>{/if}
			<span class="quick__sheet-figure"
				><FlipNumber text={view.figure} /><span class="quick__per"> {view.per}</span></span
			>
			<span class="quick__meta">{view.score}</span>
			<ul class="quick__reasons">
				{#each view.reasons as reason (reason.key)}
					<li class="quick__reason" class:quick__reason--ok={reason.ok}>
						<span class="quick__reason-mark" aria-hidden="true">
							{#if reason.ok === null}<span class="quick__reason-dot"></span>
							{:else}<Icon name={reason.ok ? 'check' : 'x'} size={16} stroke={2.6} />{/if}
						</span>
						<span class="quick__reason-text">
							<b>{reason.title}</b>
							<span class="quick__meta">{reason.detail}</span>
						</span>
					</li>
				{/each}
			</ul>
			<div class="quick__result-actions">
				<Button
					variant="outline"
					size="large"
					shape="circle"
					aria-label="Reset"
					onclick={resetFromSheet}><Icon name="back-10" size={24} /></Button
				>
				{#if view.good || !view.current}
					<Button variant="primary" size="large" onclick={saved ? seeSaved : save}
						>{saved ? 'See it in Deal funnel' : saveLabel}</Button
					>
					<Button
						variant="outline"
						size="large"
						shape="circle"
						aria-label="Share"
						onclick={shareFromSheet}><Icon name="share" size={24} /></Button
					>
				{:else if view.current}
					<Button variant="primary" size="large" onclick={fixMine}>Fix my numbers</Button>
					<Button
						variant="outline"
						size="large"
						shape="circle"
						disabled={saved}
						aria-label={saved ? 'Saved to Deal funnel' : saveLabel}
						onclick={save}><Icon name="bookmark" size={24} /></Button
					>
				{/if}
			</div>
			{#if message && view.current}<span class="quick__meta" role="status">{message}</span>{/if}
		</div>
	{/if}
</Sheet>

<Sheet
	label="Fix my numbers"
	bind:open={
		() => !!fix,
		(next) => {
			if (!next) fix = null;
		}
	}
>
	{#if fix}
		<div class="quick__sheet-body quick__sheet-body--{fix.fixed ? 'good' : 'bad'}">
			<span class="quick__sheet-badge" aria-hidden="true">
				<Icon name={fix.fixed ? 'check' : 'sliders'} size={28} stroke={2.4} />
			</span>
			<h2 id="quick-fix-title">{fixHeadline}</h2>
			<p class="quick__sheet-lead">{fixLead}</p>
			<div class="quick__compare" role="table" aria-label="What you entered and the fixed numbers">
				<div class="quick__compare-row quick__compare-row--head" role="row">
					<span role="columnheader"></span>
					<span role="columnheader">You entered</span>
					<span role="columnheader">Fixed</span>
				</div>
				{#each fix.changes as change (change.key)}
					<div class="quick__compare-row" role="row">
						<span role="rowheader">{fixLabel(change.key)}</span>
						<span role="cell">{fixFormat(change.key, change.from)}</span>
						<span role="cell" class="quick__compare-new">{fixFormat(change.key, change.to)}</span>
					</div>
				{/each}
				<div class="quick__compare-row quick__compare-row--result" role="row">
					<span role="rowheader">Cash flow</span>
					<span role="cell"
						>{fix.before.r.cashFlow < 0 ? '−' : ''}{money(Math.abs(fix.before.r.cashFlow))}/mo</span
					>
					<span role="cell" class="quick__compare-new"
						>{fix.after.r.cashFlow < 0 ? '−' : ''}{money(Math.abs(fix.after.r.cashFlow))}/mo</span
					>
				</div>
				<div class="quick__compare-row quick__compare-row--result" role="row">
					<span role="rowheader">Deal score</span>
					<span role="cell">{fix.before.score.total}</span>
					<span role="cell" class="quick__compare-new">{fix.after.score.total}</span>
				</div>
			</div>
			<div class="quick__sheet-actions quick__sheet-actions--stack">
				<Button variant="outline" onclick={() => (fix = null)}>Keep mine</Button>
				<Button variant="primary" disabled={!fix.changes.length} onclick={useFixed}
					>Use these numbers</Button
				>
			</div>
		</div>
	{/if}
</Sheet>

<CalculatorShare
	bind:open={sharing}
	bind:note
	subject="Your rental"
	figure={`${up ? '' : '−'}${money(Math.abs(r.cashFlow))}/mo`}
	{up}
	{forumName}
	plain={calculator.plain?.(values, 'Your rental') ?? ''}
	busy={shareBusy}
	error={shareError}
	onpost={onpost ? post : undefined}
	onpdf={() => window.print()}
	onlink={copyLink}
	ondone={(text) => (message = text)}
/>

<style>
	.quick {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'methods' 'display' 'pad' 'numbers' 'top' 'ideas';
		gap: var(--rt-space-6);
		color: var(--rt-ink);
		font-variant-numeric: tabular-nums;
	}
	@media (min-width: 1024px) {
		.quick {
			grid-template-columns: minmax(0, 26rem) minmax(0, 1fr);
			grid-template-areas: 'methods methods' 'display display' 'pad numbers' 'pad top' 'pad ideas';
			align-items: start;
		}
		.quick__pad {
			position: sticky;
			top: calc(var(--quick-header-bottom, 0px) + var(--rt-space-6));
			box-sizing: border-box;
			height: calc(100dvh - var(--quick-pad-top, 0px) - var(--rt-space-6));
			min-height: 24rem;
			overflow-y: auto;
		}
		.quick__pad .quick__keys {
			grid-auto-rows: minmax(2.75rem, 1fr);
		}
		.quick__pad .quick__key {
			min-height: 2.75rem;
		}
	}
	.quick__display {
		grid-area: display;
		margin-block: calc(var(--rt-space-4) - var(--rt-space-6));
		display: flex;
		justify-content: flex-end;
	}
	.quick__top {
		grid-area: top;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}
	.quick__who {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		padding-bottom: var(--rt-space-5);
	}
	.quick__card-actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.quick__who h1 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: 600;
	}
	.quick__name {
		align-self: stretch;
		width: 100%;
		box-sizing: border-box;
	}
	.quick__preview {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		padding: var(--rt-space-4);
		border-radius: inherit;
	}
	.quick__preview-line {
		display: flex;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	.quick__preview-value {
		font-weight: 600;
	}
	.quick__big {
		color: color-mix(
			in oklch,
			color-mix(in oklch, var(--rt-blue) 70%, var(--rt-up)) 85%,
			var(--rt-ink)
		);
		font-size: calc(var(--rt-display-size) * 1.5);
		line-height: calc(var(--rt-display-line) * 1.4);
		font-weight: 600;
		letter-spacing: -0.035em;
	}
	.quick__big--list {
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
	}
	.quick__list-top {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-2) var(--rt-space-3);
	}
	.quick__headline {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-4);
	}
	.quick__david {
		flex: none;
		width: auto;
		height: calc(var(--rt-space-8) * 1.5);
		object-fit: contain;
	}
	.quick__logo {
		display: inline-flex;
	}
	.quick__fix :global(.rt-button) {
		height: 3.75rem;
		padding-inline: var(--rt-space-6);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
	}
	.quick__big--down {
		color: var(--rt-error);
	}
	.quick__per {
		font-size: var(--rt-title-size);
		letter-spacing: 0;
		color: var(--rt-ink-2);
	}
	.quick__change {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		font-weight: 600;
	}
	.quick__numbers :global(.today-rate) {
		margin-top: var(--rt-space-4);
	}
	.quick__options {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-2);
	}
	.quick__option {
		min-height: 3.5rem;
		border: 2px solid var(--rt-line);
		border-bottom-width: 4px;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		transition:
			background-color var(--rt-motion) ease-out,
			border-color 200ms ease-out,
			color 200ms ease-out,
			transform 200ms ease-out;
		color: inherit;
		font: inherit;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		cursor: pointer;
	}
	@media (hover: hover) {
		.quick__option:hover:not([aria-checked='true']) {
			border-color: var(--rt-ink-2);
			background: var(--rt-motion-tint);
			transform: translateY(-0.125rem);
		}
	}
	.quick__option:active {
		transform: translateY(0.125rem);
	}
	.quick__option:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.quick__option[aria-checked='true'] {
		border-color: var(--rt-cta);
		border-bottom-color: color-mix(in srgb, var(--rt-cta) 72%, black);
		background: var(--rt-cta);
		color: var(--rt-on-cta);
	}
	.quick__pad-actions :global(.rt-button) {
		flex: 1;
	}
	.quick__numbers {
		grid-area: numbers;
	}
	.quick__ideas {
		grid-area: ideas;
	}
	.quick {
		--quick-beat: 1.2s;
		--quick-beat-ease: ease-in-out;
	}
	.quick__rows {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--rt-space-2);
		list-style: none;
		margin: 0;
		padding: 0;
	}
	.quick__row {
		position: relative;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-4);
		width: 100%;
		min-height: 3.5rem;
		padding: var(--rt-space-3) var(--rt-space-4);
		--quick-row-radius: 1rem;
		--quick-ring-gap: 3px;
		--quick-row-line: 2px;
		border: 0;
		border-radius: var(--quick-row-radius);
		corner-shape: superellipse(1.6);
		background: transparent;
		box-shadow: inset 0 0 0 var(--quick-row-line) var(--rt-line);
		color: inherit;
		font: inherit;
		text-align: left;
		cursor: pointer;
		transition:
			background-color var(--rt-motion) ease-out,
			box-shadow 200ms ease-out,
			opacity 160ms ease-out;
	}
	@media (hover: hover) {
		.quick__row:hover {
			background: var(--rt-wash);
		}
	}
	.quick__row--total,
	.quick__row--total:hover {
		cursor: default;
		background: color-mix(in srgb, var(--rt-ink) 6%, transparent);
		box-shadow: none;
	}
	.quick__row--total .quick__row-name {
		display: flex;
		flex-direction: column;
	}
	.quick__row--on,
	.quick__row--on:hover {
		background: transparent;
		box-shadow: inset 0 0 0 var(--quick-row-line) var(--rt-line);
	}
	.quick__row--on::after {
		content: '';
		position: absolute;
		inset: calc(-1 * (var(--quick-ring-gap) + var(--quick-row-line)));
		border: var(--quick-row-line) solid var(--rt-line);
		border-radius: calc(var(--quick-row-radius) + var(--quick-ring-gap) + var(--quick-row-line));
		corner-shape: superellipse(1.6);
		pointer-events: none;
	}
	:global(::view-transition-group(rt-pad)) {
		animation-duration: var(--rt-motion-slow);
		animation-timing-function: var(--rt-motion-ease);
		z-index: calc(var(--rt-z-raised) + 3);
	}
	:global(::view-transition-old(rt-pad)) {
		animation: quick-pad-out var(--rt-motion) ease-in both;
	}
	:global(::view-transition-new(rt-pad)) {
		animation: quick-pad-in var(--rt-motion-slow) var(--rt-motion-ease) var(--rt-motion-press) both;
	}
	@keyframes quick-pad-out {
		to {
			opacity: 0;
			transform: translateY(-0.75rem) scale(0.98);
		}
	}
	@keyframes quick-pad-in {
		from {
			opacity: 0;
			transform: translateY(1rem) scale(0.98);
		}
	}
	.quick__row-end {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		transition: transform var(--rt-motion) var(--rt-motion-ease);
	}
	.quick__run {
		display: grid;
		gap: var(--rt-space-3);
		padding-block: var(--rt-space-4);
	}
	.quick__item {
		display: flex;
		align-items: stretch;
		gap: var(--rt-space-2);
	}
	.quick__box {
		position: relative;
		display: flex;
		flex: 1;
		min-width: 0;
	}
	.quick__box > .quick__row {
		flex: 1;
		width: auto;
		min-width: 0;
	}
	.quick__box--per > .quick__row {
		padding-right: calc(var(--rt-space-7) + var(--rt-space-1));
	}
	.quick__box--year > .quick__row {
		padding-right: calc(var(--rt-space-7) - var(--rt-space-2));
	}
	.quick__box-per {
		position: absolute;
		inset-block: 0;
		right: var(--rt-space-3);
		display: flex;
		align-items: center;
	}
	.quick__box-per :global(.rt-button) {
		min-width: 0;
		padding-inline: var(--rt-space-1);
		color: var(--rt-blue-text);
		font-size: var(--rt-title-size);
	}
	.quick__item > .quick__row {
		flex: 1;
		width: auto;
		min-width: 0;
	}
	.quick__chip.quick__clear {
		display: none;
		align-self: stretch;
		height: auto;
		min-height: 3.5rem;
	}
	.quick__item:hover .quick__chip.quick__clear,
	.quick__box:has(> .quick__row:focus-visible) + .quick__chip.quick__clear {
		display: inline-flex;
		animation: quick-clear-in var(--rt-motion) var(--rt-motion-ease) both;
	}
	@keyframes quick-clear-in {
		from {
			opacity: 0;
			transform: translateX(0.75rem) scale(0.9);
		}
	}
	:global(::view-transition-group(rt-save-panel)) {
		animation-duration: var(--rt-motion-slow);
		animation-timing-function: ease-in-out;
		z-index: calc(var(--rt-z-raised) + 2);
	}
	:global(::view-transition-old(rt-save-panel)),
	:global(::view-transition-new(rt-save-panel)) {
		height: 100%;
		width: 100%;
		object-fit: none;
		object-position: top center;
		overflow: clip;
		animation: quick-save-fade var(--rt-motion-slow) ease-in-out both;
	}
	:global(::view-transition-old(rt-save-panel)) {
		animation-direction: reverse;
	}
	@keyframes quick-save-fade {
		from {
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.quick__chip.quick__clear {
			animation: none;
		}
	}
	.quick__editing {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		padding: 0 var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-blue);
		color: var(--rt-paper);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
	}
	.quick__editing::before {
		content: '';
		width: 0.375rem;
		height: 0.375rem;
		border-radius: var(--rt-radius-pill);
		background: currentColor;
		animation: quick-pulse var(--quick-beat) var(--quick-beat-ease) infinite;
	}
	.quick__caret {
		display: inline-block;
		width: 0.125rem;
		height: 0.9em;
		margin-left: var(--rt-space-2);
		vertical-align: -0.05em;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-blue);
		animation: quick-blink var(--rt-motion-slow) steps(1) infinite;
	}
	.quick__address {
		box-sizing: border-box;
		min-height: 3.5rem;
		margin-block: var(--rt-space-3);
		padding: var(--rt-space-3) var(--rt-space-4);
		border: 0;
		border-radius: 1rem;
		corner-shape: superellipse(1.6);
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 0.75px var(--rt-line);
		color: var(--rt-ink);
		font: inherit;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		text-align: left;
		transition: box-shadow var(--rt-motion) ease-out;
	}
	.quick__address:focus {
		outline: none;
		box-shadow:
			inset 0 0 0 0.75px var(--rt-blue),
			0 0 0 2px var(--rt-paper),
			0 0 0 2.75px var(--rt-blue);
	}
	.quick__row-end:has(> .quick__row-value--clip) {
		flex: 1;
		flex-direction: row-reverse;
		justify-content: flex-end;
		min-width: 0;
	}
	.quick__row-value--clip {
		min-width: 0;
		text-align: left;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.quick__rows > :global(li) {
		grid-column: 1 / -1;
	}
	.quick__rows > .quick__item--half {
		grid-column: auto;
	}
	.quick__row--half {
		gap: var(--rt-space-2);
	}
	.quick__row--filled {
		box-shadow: inset 0 0 0 var(--quick-row-line) var(--rt-blue);
	}
	@media (max-width: 40rem) {
		.quick__rows > .quick__item--half {
			grid-column: 1 / -1;
		}
	}
	.quick__group {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--rt-space-3);
		padding-top: var(--rt-space-4);
	}
	.quick__group h3 {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		font-weight: var(--rt-title-weight);
		color: var(--rt-ink-2);
		text-transform: uppercase;
	}
	.quick__group h3 {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.quick__loan-help {
		position: relative;
		display: inline-grid;
		place-items: center;
		color: var(--rt-blue-text);
		text-transform: none;
	}
	.quick__group .quick__loan-tip {
		position: absolute;
		z-index: var(--rt-z-raised);
		left: 0;
		bottom: calc(100% + var(--rt-space-2));
		width: max-content;
		max-width: 16rem;
		padding: var(--rt-space-2) var(--rt-space-3);
		border-radius: var(--rt-space-2);
		background: var(--rt-ink);
		color: var(--rt-paper);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: normal;
		font-weight: var(--rt-title-weight);
		text-align: left;
		opacity: 0;
		pointer-events: none;
		transition: opacity var(--rt-motion) ease-out;
	}
	.quick__lo {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		padding: var(--rt-space-1) var(--rt-space-2);
		border-radius: var(--rt-space-3);
		background: color-mix(in srgb, var(--rt-blue) 8%, var(--rt-paper));
		color: var(--rt-blue-text);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-title-weight);
		text-decoration: none;
	}
	.quick__lo img {
		height: 2.5rem;
		width: auto;
	}
	.quick__lo-words {
		display: flex;
		flex-direction: column;
	}
	.quick__lo-words span {
		color: var(--rt-ink-2);
		font-weight: var(--rt-weight-regular);
	}
	.quick__lo:hover {
		background: color-mix(in srgb, var(--rt-blue) 14%, var(--rt-paper));
	}
	.quick__down-unit {
		display: flex;
		justify-content: center;
	}
	.quick__group-help {
		padding: 0;
		border: 0;
		background: none;
		cursor: help;
	}
	.quick__group .quick__loan-tip--end {
		left: auto;
		right: 0;
	}
	.quick__loan-help:hover .quick__loan-tip,
	.quick__loan-help:focus-visible .quick__loan-tip {
		opacity: 1;
	}
	.quick__group span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	.quick__ideas {
		display: grid;
		gap: var(--rt-space-3);
	}
	.quick__views {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-3);
		padding-block: var(--rt-space-3);
	}
	.quick__ideas-title {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		letter-spacing: var(--rt-title-tracking);
		font-weight: 600;
	}
	.quick__idea-text {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		min-width: 0;
	}
	.quick__idea-use {
		flex: none;
		padding: 0 var(--rt-space-3);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink);
		color: var(--rt-paper);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
	}
	.quick__ask {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
	}
	.quick__max {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.quick__funnel {
		padding-top: var(--rt-space-4);
	}
	.quick__max-sheet {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-5);
	}
	.quick__max-sheet p {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.quick__max-icon {
		display: grid;
		place-items: center;
		width: var(--rt-space-7);
		height: var(--rt-space-7);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink-2);
	}
	.quick__max-icon--works {
		background: color-mix(in srgb, var(--rt-up) 14%, transparent);
		color: var(--rt-up);
	}
	.quick__max-icon--fails {
		background: color-mix(in srgb, var(--rt-error) 14%, transparent);
		color: var(--rt-error);
	}
	.quick__chev {
		display: inline-flex;
	}
	.quick__chev--up {
		rotate: 180deg;
	}
	.quick__space {
		display: flex;
		flex: 1 0 100%;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-2);
		min-width: 0;
	}
	.quick__space > :global(:not(.rt-button)) {
		align-self: stretch;
	}
	.quick__return {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		padding: var(--rt-space-2) var(--rt-space-3);
		border: 2px solid var(--rt-up);
		border-radius: var(--rt-radius-well);
		background: color-mix(in srgb, var(--rt-up) 10%, var(--rt-paper));
		box-shadow: var(--rt-shadow-lift);
		color: var(--rt-ink);
	}
	.quick__return--down {
		border-color: var(--rt-error);
		background: color-mix(in srgb, var(--rt-error) 10%, var(--rt-paper));
	}
	.quick__return b {
		color: var(--rt-up);
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		letter-spacing: var(--rt-display-tracking);
		font-weight: var(--rt-weight-semibold);
		font-variant-numeric: tabular-nums;
	}
	.quick__return--down b {
		color: var(--rt-error);
	}
	.quick__return-words {
		display: flex;
		flex-direction: column;
	}
	.quick__return-label {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: var(--rt-weight-semibold);
	}
	.quick__return-detail {
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.quick__methods {
		grid-area: methods;
		min-width: 0;
		scroll-margin-top: var(--rt-space-3);
	}
	.quick__chips {
		position: relative;
		z-index: var(--rt-z-raised);
		display: flex;
		align-items: flex-start;
		gap: var(--rt-space-2);
		padding-top: var(--rt-space-1);
		padding-bottom: var(--rt-space-2);
		scroll-padding: 0 var(--rt-bleed, 0rem);
		overflow-x: auto;
		overflow-y: hidden;
		overscroll-behavior-x: contain;
		scrollbar-width: none;
	}
	@media (pointer: fine) {
		.quick__chips {
			cursor: grab;
		}
		.quick__chips[data-dragging] {
			cursor: grabbing;
			user-select: none;
		}
	}
	.quick__chips::-webkit-scrollbar {
		display: none;
	}
	.quick__chip-icon {
		display: inline-flex;
	}
	.quick__chip .quick__chip-icon :global(svg) {
		color: currentColor;
	}
	.quick__chip {
		position: relative;
		flex: none;
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		width: fit-content;
		height: fit-content;
		min-height: 3rem;
		padding: var(--rt-space-2) var(--rt-space-4);
		border: 2px solid var(--rt-line);
		border-bottom-width: 4px;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink);
		font: inherit;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		white-space: nowrap;
		cursor: pointer;
		transition:
			background-color var(--rt-motion) ease-out,
			border-color 200ms ease-out,
			color 200ms ease-out;
	}
	.quick__chip::after {
		content: '';
		position: absolute;
		inset: -2px -2px -4px;
		border-radius: inherit;
		corner-shape: inherit;
		box-shadow: 0 0 0 2px var(--rt-cta);
		opacity: 0;
		pointer-events: none;
	}
	@media (hover: hover) {
		.quick__chip:hover:not(.quick__chip--on) {
			background: var(--rt-motion-tint);
		}
	}
	.quick__chip :global(svg) {
		color: var(--rt-up);
	}
	.quick__chip--on,
	.quick__chip--on:hover {
		border-color: var(--rt-cta);
		border-bottom-color: color-mix(in srgb, var(--rt-cta) 72%, black);
		background: var(--rt-cta);
		color: var(--rt-on-cta);
	}
	.quick__chip--on :global(svg) {
		color: var(--rt-on-cta);
	}
	.quick__ping {
		position: absolute;
		inset: 0;
		border-radius: var(--quick-row-radius);
		corner-shape: superellipse(1.6);
		box-shadow: 0 0 0 2px var(--rt-cta);
		opacity: 0;
		pointer-events: none;
	}
	@media (prefers-reduced-motion: no-preference) {
		.quick__ping {
			animation: quick-ping var(--quick-beat) var(--quick-beat-ease) infinite;
		}
	}
	@keyframes quick-ping {
		0%,
		100% {
			opacity: 0;
			box-shadow: 0 0 0 10px var(--rt-cta);
		}
		50% {
			opacity: 0.9;
			box-shadow: 0 0 0 2px var(--rt-cta);
		}
	}
	.quick__reason-dot {
		width: 0.375rem;
		height: 0.375rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-ink-2);
	}
	.quick__reason:not(.quick__reason--ok) .quick__reason-mark:has(.quick__reason-dot) {
		background: var(--rt-wash);
	}
	.quick__row-name {
		font-size: var(--rt-title-size);
		line-height: 1.75rem;
		font-weight: 600;
		color: var(--rt-ink);
	}
	.quick__row-value {
		font-size: var(--rt-title-size);
		line-height: 1.75rem;
		font-weight: 600;
		color: var(--rt-ink);
		text-align: right;
	}
	.quick__meta {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		font-weight: 400;
		letter-spacing: 0;
	}
	.quick__up {
		color: var(--rt-up);
	}
	.quick__pad {
		grid-area: pad;
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--rt-space-4);
		padding: 0 0 var(--rt-space-6);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-wash);
		color: var(--rt-ink);
		text-align: center;
	}
	.quick__pad > :not(.quick__chips) {
		margin: 0 var(--rt-space-6);
	}
	.quick__pad > :first-child:not(.quick__chips) {
		margin-top: var(--rt-space-6);
	}
	.quick__pad-label,
	.quick__pad-hint {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		color: var(--rt-ink-2);
	}
	.quick__pad-warn {
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		color: var(--rt-error);
	}
	.quick__pad-hint {
		font-weight: 400;
		padding-bottom: var(--rt-space-3);
	}
	.quick__pad-value {
		line-height: 1.2;
		font-weight: 600;
		letter-spacing: -0.04em;
		padding: var(--rt-space-5) 0 var(--rt-space-2);
		display: flex;
		align-items: center;
		justify-content: center;
		white-space: nowrap;
		font-size: calc(var(--rt-display-size) * 1.5);
	}
	.quick__row--half .quick__editing {
		display: none;
	}
	.quick__down {
		display: flex;
		align-items: stretch;
		gap: var(--rt-space-3);
	}
	.quick__down-part {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		white-space: nowrap;
	}
	.quick__down-part b {
		color: var(--rt-blue-text);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
		font-variant-numeric: tabular-nums;
	}
	.quick__down-part--cash {
		justify-content: center;
		padding-left: var(--rt-space-3);
		border-left: 1px solid var(--rt-line);
	}
	.quick__down-part--cash b {
		color: var(--rt-up);
	}
	.quick__row-value--rent {
		color: var(--rt-blue-text);
	}
	.quick__row-name--add {
		color: var(--rt-blue-text);
	}
	.quick__row-value--guess {
		color: var(--rt-ink-2);
	}
	.quick__pad-value--empty {
		opacity: 0.4;
	}
	.quick__suggest {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-2);
		padding-bottom: var(--rt-space-3);
	}
	.quick__suggest ul {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		width: 100%;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.quick__suggest li {
		display: flex;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	.quick__rehab {
		display: flex;
		justify-content: center;
		padding-bottom: var(--rt-space-3);
	}
	.quick__keys {
		display: grid;
		flex: 1;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		grid-auto-rows: minmax(3.5rem, 1fr);
		gap: var(--rt-space-2);
	}
	.quick__key {
		min-height: 3.5rem;
		border: 0;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		box-shadow: var(--rt-shadow-raise);
		color: inherit;
		font: inherit;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: 600;
		cursor: pointer;
		transition:
			background-color var(--rt-motion-press) ease-out,
			box-shadow 90ms ease-out,
			translate 90ms ease-out;
	}
	@media (hover: hover) {
		.quick__key:hover:not(:disabled) {
			background: color-mix(in srgb, var(--rt-ink) 10%, var(--rt-paper));
		}
	}
	.quick__key:active:not(:disabled) {
		translate: 0 0.125rem;
		background: color-mix(in srgb, var(--rt-ink) 16%, var(--rt-paper));
	}
	.quick__key:disabled {
		opacity: var(--rt-disabled-opacity);
		cursor: default;
	}
	.quick__reset {
		display: flex;
		justify-content: center;
		gap: var(--rt-space-3);
	}
	.quick__locate {
		box-sizing: border-box;
		width: auto;
		align-self: stretch;
		justify-content: center;
	}
	.quick__locate:disabled {
		opacity: 0.6;
		cursor: default;
	}
	.quick__or {
		align-self: center;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
	}
	.quick__map-sheet {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding: var(--rt-space-5) var(--rt-space-5) var(--rt-space-5);
	}
	.quick__map-sheet h2 {
		margin: 0;
		text-align: center;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
	}
	.quick__map {
		position: relative;
		height: 22rem;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		overflow: hidden;
		background: var(--rt-wash);
	}
	.quick__map-pin {
		position: absolute;
		top: 50%;
		left: 50%;
		translate: -50% -100%;
		color: var(--rt-cta);
		pointer-events: none;
	}
	.quick__pad-actions {
		margin-top: auto;
		display: flex;
		gap: var(--rt-space-3);
		padding-top: var(--rt-space-2);
	}
	.quick__heading {
		font-size: var(--rt-title-size);
		line-height: 1.75rem;
		font-weight: 600;
		color: var(--rt-ink);
	}
	.quick__sub {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		color: var(--rt-ink);
	}
	.quick__stack {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}
	.quick__sheet-body {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-3);
		padding: var(--rt-space-7) var(--rt-space-6) var(--rt-space-6);
		text-align: center;
	}
	.quick__sheet-body h2 {
		margin: 0;
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		font-weight: var(--rt-display-weight);
		letter-spacing: var(--rt-display-tracking);
		text-wrap: balance;
	}
	.quick__sheet-lead {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.quick__sheet-badge {
		display: grid;
		place-items: center;
		width: 4rem;
		height: 4rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-up);
		color: var(--rt-paper);
	}
	.quick__sheet-body--bad .quick__sheet-badge {
		background: var(--rt-error);
	}
	.quick__sheet-figure {
		font-size: calc(var(--rt-display-size) * 1.5);
		line-height: calc(var(--rt-display-line) * 1.3);
		font-weight: 600;
		letter-spacing: -0.035em;
		color: var(--rt-up);
	}
	.quick__sheet-body--bad .quick__sheet-figure {
		color: var(--rt-ink);
	}
	.quick__reasons {
		align-self: stretch;
		list-style: none;
		margin: var(--rt-space-3) 0 0;
		padding: 0;
		text-align: left;
	}
	.quick__reason {
		display: flex;
		align-items: flex-start;
		gap: var(--rt-space-3);
		padding: var(--rt-space-3) 0;
		border-top: 1px solid var(--rt-line);
	}
	.quick__reason-mark {
		flex: none;
		display: grid;
		place-items: center;
		width: 1.5rem;
		height: 1.5rem;
		border-radius: var(--rt-radius-pill);
		background: color-mix(in srgb, var(--rt-error) 14%, transparent);
		color: var(--rt-error);
	}
	.quick__reason--ok .quick__reason-mark {
		background: color-mix(in srgb, var(--rt-up) 14%, transparent);
		color: var(--rt-up);
	}
	.quick__reason-text {
		display: flex;
		flex-direction: column;
	}
	.quick__compare {
		align-self: stretch;
		margin-top: var(--rt-space-3);
		text-align: left;
	}
	.quick__compare-row {
		display: grid;
		grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr) minmax(0, 1fr);
		gap: var(--rt-space-3);
		align-items: center;
		min-height: 2.75rem;
		border-top: 1px solid var(--rt-line);
		font-weight: 600;
	}
	.quick__compare-row > :nth-child(n + 2) {
		text-align: right;
	}
	.quick__compare-row > :nth-child(2) {
		color: var(--rt-ink-2);
		font-weight: 400;
	}
	.quick__compare-row--head {
		min-height: 2rem;
		border-top: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		font-weight: 400;
	}
	.quick__compare-row--result {
		font-size: var(--rt-body-size);
	}
	.quick__compare-new {
		color: var(--rt-up);
	}
	.quick__sheet-body--bad .quick__compare-new {
		color: var(--rt-ink);
	}
	.quick__sheet-actions {
		align-self: stretch;
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(7rem, 1fr));
		gap: var(--rt-space-3);
		padding-top: var(--rt-space-3);
	}
	.quick__sheet-actions :global(.rt-button) {
		width: 100%;
	}
	.quick__result-actions {
		align-self: stretch;
		display: grid;
		grid-template-columns: auto 1fr auto;
		align-items: center;
		gap: var(--rt-space-3);
		padding-top: var(--rt-space-4);
	}
	.quick__result-actions > :global(.rt-button:not(.rt-button--circle)) {
		width: 100%;
		min-width: 0;
	}
	.quick__result-actions > :global(.rt-button--circle),
	.quick__close :global(.rt-button--circle) {
		flex: none;
		aspect-ratio: 1;
		width: auto;
		min-width: max-content;
	}
	.quick__close {
		position: absolute;
		top: var(--rt-space-3);
		right: var(--rt-space-4);
		z-index: var(--rt-z-raised);
	}
	:global(dialog.rt-sheet:has(.quick__sheet-body--result)) {
		overflow: hidden;
	}
	.quick__sheet-body--result {
		gap: var(--rt-space-2);
		padding-top: var(--rt-space-6);
	}
	.quick__sheet-body--result .quick__sheet-badge {
		width: 3rem;
		height: 3rem;
	}
	.quick__sheet-body--result .quick__sheet-figure {
		line-height: var(--rt-display-line);
		padding-top: var(--rt-space-2);
	}
	.quick__sheet-body--result .quick__reasons {
		margin-top: var(--rt-space-2);
	}
	.quick__sheet-body--result .quick__reason {
		padding: var(--rt-space-2) 0;
	}
	@media (max-height: 39.99rem) {
		.quick__sheet-body--result .quick__sheet-badge,
		.quick__sheet-body--result > .quick__meta:not([role]) {
			display: none;
		}
	}
	@media (max-height: 47.99rem) {
		.quick__sheet-body--result .quick__sheet-lead,
		.quick__sheet-body--result .quick__reason-text .quick__meta {
			display: none;
		}
	}
	@media (max-width: 767px) {
		:global(dialog.rt-sheet[open]:has(.quick__sheet-body--full)) {
			width: 100%;
			height: 100dvh;
			max-height: none;
			margin: 0;
			padding: env(safe-area-inset-top) 0 env(safe-area-inset-bottom);
			border-radius: 0;
			box-shadow: none;
			animation-name: quick-fade-in;
			animation-duration: var(--rt-motion);
		}
		:global(dialog.rt-sheet[open]:has(.quick__sheet-body--full) > .rt-sheet__grab) {
			display: none;
		}
		.quick__sheet-body--full {
			box-sizing: border-box;
			min-height: 100%;
			justify-content: center;
		}
		.quick__close--result {
			top: calc(var(--rt-space-3) + env(safe-area-inset-top));
		}
	}
	@media (prefers-reduced-motion: reduce) {
		:global(dialog.rt-sheet[open]:has(.quick__sheet-body--full)) {
			animation: none;
		}
	}
	:global(dialog.rt-sheet[open]:has(.quick__sheet-body--fading)),
	:global(dialog.rt-sheet[open]:has(.quick__sheet-body--fading))::backdrop {
		animation: quick-fade-out var(--rt-motion) ease-in forwards;
	}
	@keyframes quick-fade-in {
		from {
			opacity: 0;
			transform: scale(0.98);
		}
	}
	@keyframes quick-fade-out {
		to {
			opacity: 0;
		}
	}
	.quick__sheet-actions--stack > :global(:first-child) {
		grid-column: 1 / -1;
		order: 1;
	}
	.quick__sheet-actions--stack > :global(:nth-child(2):last-child) {
		grid-column: 1 / -1;
	}
	@keyframes quick-sheet-up {
		from {
			transform: translateY(100%);
		}
	}
	@keyframes quick-blink {
		50% {
			opacity: 0;
		}
	}
	@keyframes quick-pulse {
		50% {
			opacity: 0.3;
		}
	}
	.quick__live {
		display: none;
	}
	@media (max-width: 1023px) {
		.quick--intro .quick__top,
		.quick--intro .quick__numbers,
		.quick--intro .quick__ideas {
			display: none;
		}
		.quick--intro .quick__pad {
			min-height: calc(100dvh - 12rem);
			justify-content: center;
		}
		.quick {
			--quick-sheet: 80dvh;
		}
		.quick--sheet-open {
			padding-bottom: var(--quick-sheet);
		}
		.quick--working {
			grid-template-areas: 'methods' 'display' 'numbers' 'top' 'ideas';
		}
		.quick :global(.rt-sheet--docked) {
			display: flex;
			flex-direction: column;
			height: var(--quick-sheet);
			max-height: none;
			overflow-y: auto;
		}
		.quick__pad--in-sheet {
			min-height: 0;
			padding: 0 0 var(--rt-space-2);
			border-radius: 0;
			background: transparent;
		}
		.quick__pad--in-sheet {
			flex: 1;
		}
		.quick__pad--in-sheet .quick__keys {
			grid-auto-rows: minmax(3.75rem, 1fr);
		}
		.quick__pad--in-sheet .quick__key {
			min-height: 0;
		}
		.quick__pad--in-sheet .quick__pad-value {
			padding: 0;
			font-size: calc(var(--rt-display-size) * 1.25);
		}
		.quick__pad--in-sheet .quick__pad-hint {
			display: none;
		}
		.quick__live {
			position: fixed;
			inset: auto var(--rt-gutter) calc(var(--rt-space-4) + env(safe-area-inset-bottom));
			z-index: var(--rt-z-floating);
			display: flex;
			align-items: center;
			justify-content: space-between;
			gap: var(--rt-space-4);
			padding: var(--rt-space-4) var(--rt-space-5);
			border: 0;
			border-radius: var(--rt-radius-squircle-24);
			corner-shape: var(--rt-corner-shape);
			background: color-mix(in srgb, var(--rt-paper) 68%, transparent);
			-webkit-backdrop-filter: blur(24px) saturate(180%);
			backdrop-filter: blur(24px) saturate(180%);
			color: var(--rt-ink);
			font: inherit;
			text-align: left;
			cursor: pointer;
			box-shadow: var(--rt-shadow-lift);
			animation: quick-sheet-up var(--rt-motion-slow) var(--rt-motion-ease) both;
		}
		.quick__live::before {
			content: '';
			position: absolute;
			inset: 0;
			padding: 1px;
			border-radius: inherit;
			corner-shape: inherit;
			background: linear-gradient(
				to bottom,
				color-mix(in srgb, var(--rt-ink) 38%, transparent),
				color-mix(in srgb, var(--rt-ink) 4%, transparent)
			);
			-webkit-mask:
				linear-gradient(#000 0 0) content-box,
				linear-gradient(#000 0 0);
			-webkit-mask-composite: xor;
			mask:
				linear-gradient(#000 0 0) content-box exclude,
				linear-gradient(#000 0 0);
			pointer-events: none;
		}
		@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
			.quick__live {
				background: var(--rt-paper);
			}
		}
		.quick__live:focus-visible {
			outline: var(--rt-focus-ring);
			outline-offset: var(--rt-focus-offset);
		}
		.quick__live b {
			flex: none;
			font-size: var(--rt-body-size);
			line-height: var(--rt-body-line);
			font-weight: 600;
			font-variant-numeric: tabular-nums;
			white-space: nowrap;
		}
		.quick__live-label {
			min-width: 0;
			overflow: hidden;
			font-size: var(--rt-body-size);
			line-height: var(--rt-body-line);
			white-space: nowrap;
			text-overflow: ellipsis;
		}
		.quick {
			gap: var(--rt-space-8);
		}
		.quick__top {
			gap: var(--rt-space-3);
		}
		.quick__who {
			padding-bottom: var(--rt-space-6);
		}
		.quick__rows {
			gap: var(--rt-space-3);
		}
		.quick--working:not(.quick--ready) .quick__ideas,
		.quick--working:not(.quick--ready) .quick__numbers :global(.today-rate) {
			display: none;
		}
	}
	@media (max-width: 767px) {
		.quick {
			--rt-bleed: var(--rt-gutter);
		}
		.quick :global(.rt-sheet--docked) {
			z-index: calc(var(--rt-z-floating) + 1);
		}
		.quick__live {
			bottom: calc(var(--app-bottom-space, 0px) + var(--rt-space-3));
			z-index: var(--rt-z-floating);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.quick__chip--shake,
		.quick__caret,
		.quick__live,
		.quick__editing::before {
			animation: none;
		}
		.quick__key,
		.quick__chip,
		.quick__row {
			transition: none;
		}
	}
	.quick__tabs {
		overflow-x: auto;
		scrollbar-width: none;
		padding-bottom: var(--rt-space-4);
	}
	.quick__tabs::-webkit-scrollbar {
		display: none;
	}
	.quick--list {
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'methods' 'display' 'numbers' 'top' 'ideas';
		align-content: start;
	}
	.quick--list:not(
		:has(> .quick__top > :global(:not(.result-chart)), > .quick__top > :global(.result-chart > *))
	) {
		grid-template-areas: 'methods' 'display' 'numbers' 'ideas';
	}
	.quick--list
		> .quick__top:not(:has(> :global(:not(.result-chart)), > :global(.result-chart > *))) {
		display: none;
	}
	.quick--list > :is(.quick__numbers, .quick__top, .quick__ideas) {
		box-sizing: border-box;
		width: 100%;
		max-width: 30rem;
		justify-self: center;
	}
</style>
