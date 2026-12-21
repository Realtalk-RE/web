<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import SharedDealCard from '#lib/vault/SharedDealCard.svelte';
	import { cardCalculation, dealCardCalculation } from '#lib/vault/dealCard.js';
	import { setContact, setMarket, setRecord, setStage } from '#lib/vault/deals.js';
	import { addReminder, reminders, whenText } from '#lib/vault/reminders.svelte.js';
	import { DEAL_STAGES } from '#lib/nav.js';
	import { findCalculator, prefillHref } from '#lib/calculators/index.js';

	import { loanOfficer } from '#lib/calculators/helpLinks.js';
	import { fixNumbers, MIN_CASH_FLOW } from '../analyze/fixNumbers.js';

	let { deal, onchange = () => {} } = $props();

	const MARKETS = [
		{ id: 'on', label: 'On market (MLS)' },
		{ id: 'off', label: 'Off market' }
	];
	const ROLES = {
		on: [{ id: 'agent', label: 'Agent' }],
		off: [
			{ id: 'owner', label: 'Owner' },
			{ id: 'wholesaler', label: 'Wholesaler' }
		]
	};
	const ROLE_NAMES = { agent: 'Listing agent', owner: 'Owner', wholesaler: 'Wholesaler' };
	const AGENT_HREF = `mailto:info@davidgreene24.com?subject=${encodeURIComponent(
		'Please connect me with an agent'
	)}`;

	let editing = $state(false);
	let draft = $state({ role: 'agent', name: '', phone: '', email: '' });
	let picking = $state(false);
	let remindAt = $state('');
	let remindText = $state('');
	let offerStep = $state('');
	let offerPrice = $state('');
	let fix = $state(null);

	const values = $derived({
		...Object.fromEntries(Object.entries(deal.numbers ?? {}).map(([k, v]) => [k, v ?? ''])),
		...(deal.calc?.values ?? {})
	});
	const calculation = $derived(
		dealCardCalculation(deal) ?? cardCalculation('cash-flow', values, deal.title, deal.image)
	);
	const stageLabel = $derived(DEAL_STAGES.find((s) => s.id === deal.stage)?.label ?? 'Watchlist');
	const market = $derived(deal.market ?? 'on');
	const contact = $derived(deal.contact);
	const who = $derived(
		contact?.name || (contact ? ROLE_NAMES[contact.role].toLowerCase() : 'the contact')
	);
	const next = $derived(reminders.forDeal(deal.id)[0] ?? null);
	const offer = $derived(deal.records?.offer ?? null);
	const digits = (phone) => String(phone ?? '').replace(/[^0-9+]/g, '');
	const money = (n) => `$${Math.round(Number(n) || 0).toLocaleString('en-US')}`;
	const calcLink = (id) => {
		const calculator = findCalculator(id);
		if (!calculator) return '/analyze';
		const [path, query] = prefillHref(calculator, values).split('?');
		const params = new URLSearchParams(query);
		params.set('address', deal.title);
		return `${path}?${params}`;
	};
	const runHref = $derived(deal.href || calcLink('cash-flow'));

	function startEdit() {
		draft = {
			role: ROLES[market][0].id,
			name: '',
			phone: '',
			email: '',
			...(contact ?? {})
		};
		if (!ROLES[market].some((r) => r.id === draft.role)) draft.role = ROLES[market][0].id;
		editing = true;
	}

	function saveContact(event) {
		event.preventDefault();
		setContact(deal.id, draft);
		editing = false;
		onchange();
	}

	function pickMarket(next) {
		setMarket(deal.id, next);
		if (contact && !ROLES[next].some((r) => r.id === contact.role)) {
			setContact(deal.id, { ...contact, role: ROLES[next][0].id });
		}
		onchange();
	}

	function stamp(d) {
		const pad = (n) => String(n).padStart(2, '0');
		return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
	}

	function daysOut(days) {
		const d = new Date();
		d.setDate(d.getDate() + days);
		d.setHours(9, 0, 0, 0);
		return d;
	}

	function remind(at, title = `Follow up with ${who}`) {
		addReminder({ dealId: deal.id, title, place: deal.title, href: '/track', at });
		picking = false;
	}

	function openPicker() {
		remindAt = stamp(daysOut(1));
		remindText = `Follow up with ${who}`;
		picking = true;
	}

	function savePicked(event) {
		event.preventDefault();
		remind(remindAt, remindText);
	}

	function findPrice() {
		fix = fixNumbers({ ...values });
		offerStep = 'help';
	}

	function saveOffer(amount) {
		const n = Math.round(Number(String(amount).replace(/[^0-9.]/g, '')));
		if (!n) return;
		setRecord(deal.id, 'offer', {
			amount: String(n),
			date: new Date().toISOString().slice(0, 10),
			status: 'Sent'
		});
		if (deal.stage === 'watch' || deal.stage === 'analyze') setStage(deal.id, 'offer');
		offerStep = 'done';
		onchange();
	}

	function underContract() {
		setRecord(deal.id, 'offer', { ...(offer ?? {}), status: 'Accepted' });
		setStage(deal.id, 'escrow');
		onchange();
	}
</script>

<article class="rec">
	<header class="rec__head">
		<h2>{deal.title}</h2>
		<span class="rec__stage">{stageLabel}</span>
	</header>

	<div class="rec__body">
		<div class="rec__card"><SharedDealCard {calculation} createdAt={deal.addedAt} /></div>
		<div class="rec__parts">
			<section class="rec__part" aria-label="Contact">
				<h3>Contact</h3>
				<SegmentedControl
					size="small"
					label="Where it’s listed"
					options={MARKETS}
					active={market}
					onchange={pickMarket}
				/>
				{#if editing}
					<form class="rec__form" onsubmit={saveContact}>
						{#if ROLES[market].length > 1}
							<SegmentedControl
								size="small"
								label="Who you’re talking to"
								options={ROLES[market]}
								active={draft.role}
								onchange={(role) => (draft.role = role)}
							/>
						{/if}
						<Input label="Name" bind:value={draft.name} autocomplete="name" />
						<Input label="Phone" type="tel" bind:value={draft.phone} autocomplete="tel" />
						<Input label="Email" type="email" bind:value={draft.email} autocomplete="email" />
						<div class="rec__row">
							<Button variant="primary" size="compact" type="submit">Save contact</Button>
							<Button variant="tint" size="compact" onclick={() => (editing = false)}>Cancel</Button
							>
						</div>
					</form>
				{:else if contact}
					<div class="rec__contact">
						<span class="rec__meta">{ROLE_NAMES[contact.role]}</span>
						<b>{contact.name || 'No name yet'}</b>
						<div class="rec__row">
							{#if contact.phone}
								<Button variant="tint" size="compact" href="tel:{digits(contact.phone)}"
									>Call</Button
								>
								<Button variant="tint" size="compact" href="sms:{digits(contact.phone)}"
									><Icon name="chat" size={16} /> Text</Button
								>
							{/if}
							{#if contact.email}
								<Button variant="tint" size="compact" href="mailto:{contact.email}"
									><Icon name="mail" size={16} /> Email</Button
								>
							{/if}
							<Button variant="link" size="compact" onclick={startEdit}>Edit</Button>
						</div>
					</div>
				{:else}
					<Button variant="tint" size="compact" onclick={startEdit}
						><Icon name="plus" size={16} />
						{market === 'on' ? 'Add the listing agent' : 'Add the owner or wholesaler'}</Button
					>
				{/if}
			</section>

			<section class="rec__part" aria-label="Numbers">
				<h3>Numbers</h3>
				<div class="rec__row">
					<Button variant="tint" size="compact" href={runHref}
						><Icon name="calculator" size={16} /> Run the numbers</Button
					>
					<Button variant="tint" size="compact" href={calcLink('max-offer')}>Max offer</Button>
					<Button variant="tint" size="compact" href={calcLink('better-than-cash-flow')}
						>Better than cash flow</Button
					>
				</div>
			</section>

			<section class="rec__part" aria-label="Follow up">
				<h3>Follow up</h3>
				{#if next}
					<span class="rec__note"><b>{next.title}</b> · {whenText(next.at)}</span>
				{:else}
					<span class="rec__note">No follow-up set. Pick when to reach out to {who}.</span>
				{/if}
				{#if picking}
					<form class="rec__form" onsubmit={savePicked}>
						<Input label="What to do" bind:value={remindText} />
						<Input label="When" type="datetime-local" bind:value={remindAt} />
						<div class="rec__row">
							<Button variant="primary" size="compact" type="submit">Set reminder</Button>
							<Button variant="tint" size="compact" onclick={() => (picking = false)}>Cancel</Button
							>
						</div>
					</form>
				{:else}
					<div class="rec__row">
						<Button variant="tint" size="compact" onclick={() => remind(daysOut(1))}
							>Tomorrow</Button
						>
						<Button variant="tint" size="compact" onclick={() => remind(daysOut(3))}
							>In 3 days</Button
						>
						<Button variant="tint" size="compact" onclick={() => remind(daysOut(7))}
							>Next week</Button
						>
						<Button variant="link" size="compact" onclick={openPicker}>Pick a time</Button>
					</div>
				{/if}
			</section>

			<section class="rec__part rec__part--offer" aria-label="Offer">
				{#if deal.stage === 'escrow' || deal.stage === 'prep'}
					<h3>In escrow</h3>
					<span class="rec__note">Your escrow steps have started in the deal funnel.</span>
					<div class="rec__row">
						<Button variant="primary" size="compact" href="/deals/{encodeURIComponent(deal.id)}"
							>Open escrow steps</Button
						>
					</div>
				{:else if offer?.amount}
					<h3>Offer</h3>
					<span class="rec__note">You offered <b>{money(offer.amount)}</b>.</span>
					<div class="rec__row">
						<Button variant="primary" size="compact" onclick={underContract}
							>We’re under contract</Button
						>
						<Button variant="tint" size="compact" href={loanOfficer.href}>Get pre-approved</Button>
						<Button variant="tint" size="compact" href={AGENT_HREF}>Connect me with an agent</Button
						>
					</div>
				{:else if offerStep === ''}
					<h3>Want help writing an offer on this house?</h3>
					<div class="rec__row">
						<Button variant="primary" size="compact" onclick={() => (offerStep = 'ask')}
							>Yes, help me</Button
						>
						<Button variant="tint" size="compact" onclick={() => (offerStep = 'later')}
							>Not now</Button
						>
					</div>
				{:else if offerStep === 'later'}
					<Button variant="link" size="compact" onclick={() => (offerStep = 'ask')}
						>Help me write an offer</Button
					>
				{:else if offerStep === 'ask'}
					<h3>Do you have a price in mind?</h3>
					<div class="rec__row">
						<Button variant="primary" size="compact" onclick={() => (offerStep = 'price')}
							>I have a price</Button
						>
						<Button variant="tint" size="compact" onclick={findPrice}>Help me find one</Button>
					</div>
				{:else if offerStep === 'price'}
					<form
						class="rec__form"
						onsubmit={(event) => {
							event.preventDefault();
							saveOffer(offerPrice);
						}}
					>
						<Input label="Your offer price" inputmode="numeric" bind:value={offerPrice} />
						<div class="rec__row">
							<Button variant="primary" size="compact" type="submit">Save my offer</Button>
							<Button variant="tint" size="compact" onclick={() => (offerStep = 'ask')}>Back</Button
							>
						</div>
					</form>
				{:else if offerStep === 'help' && fix}
					{@const price = Number(fix.patch.price)}
					<h3>Offer about {money(price)}</h3>
					<span class="rec__note">
						{#if fix.fixed && !fix.changes.length}
							It already keeps at least {money(MIN_CASH_FLOW)} a month at this price. You could offer
							less and still have room.
						{:else if fix.fixed}
							Make it work found a deal that keeps at least {money(MIN_CASH_FLOW)} a month.
						{:else}
							Even with every lever pulled, this one doesn’t reach {money(MIN_CASH_FLOW)} a month. Offer
							low or pass.
						{/if}
					</span>
					{#if fix.changes.length}
						<ul class="rec__changes">
							{#each fix.changes as c (c.key)}
								<li>
									{c.key === 'price'
										? `Price ${money(c.from)} → ${money(c.to)}`
										: c.key === 'rent'
											? `Rent ${money(c.from)} → ${money(c.to)}/mo`
											: c.key === 'rate'
												? `Rate ${c.from}% → ${c.to}%`
												: `Down payment ${c.from}% → ${c.to}%`}
								</li>
							{/each}
						</ul>
					{/if}
					<div class="rec__row">
						<Button variant="primary" size="compact" onclick={() => saveOffer(price)}
							>Use {money(price)} as my offer</Button
						>
						<Button variant="tint" size="compact" href={loanOfficer.href}>Get pre-approved</Button>
						<Button variant="tint" size="compact" href={AGENT_HREF}>Connect me with an agent</Button
						>
					</div>
				{/if}
			</section>
		</div>
	</div>
</article>

<style>
	.rec {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding-block: var(--rt-space-5);
		border-bottom: 1px solid var(--rt-line);
	}
	.rec__body {
		display: grid;
		gap: var(--rt-space-5);
	}
	.rec__parts {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
		min-width: 0;
	}
	@media (min-width: 60rem) {
		.rec__body {
			grid-template-columns: 22rem minmax(0, 1fr);
			align-items: start;
		}
	}
	.rec__head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--rt-space-2);
	}
	.rec__head h2 {
		margin: 0;
		font-size: var(--rt-h4-size);
		line-height: var(--rt-h4-line);
		overflow-wrap: anywhere;
	}
	.rec__stage,
	.rec__meta,
	.rec__note {
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.rec__part {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-2);
	}
	.rec__part h3 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
	}
	.rec__part--offer {
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-well);
		background: var(--rt-wash);
	}
	.rec__contact {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}
	.rec__row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.rec__form {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		max-width: 28rem;
	}
	.rec__changes {
		margin: 0;
		padding-left: var(--rt-space-5);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
</style>
