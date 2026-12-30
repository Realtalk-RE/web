<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import ListRow from '#lib/components/ListRow/ListRow.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SheetHeader from '#lib/components/SheetHeader/SheetHeader.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import SharedDealCard from '#lib/vault/SharedDealCard.svelte';
	import StageMenu from '#lib/components/StageMenu/StageMenu.svelte';
	import { cardCalculation, dealCardCalculation } from '#lib/vault/dealCard.js';
	import {
		markOf,
		MENU_STAGES,
		removeDeal,
		setContact,
		setMarket,
		setRecord,
		setStage,
		stageOfMark
	} from '#lib/vault/deals.js';
	import {
		addReminder,
		completeReminder,
		reminders,
		whenText
	} from '#lib/vault/reminders.svelte.js';
	import { payoffLine } from '#lib/vault/dealView.js';
	import { watchlistHref } from '#lib/vault/watchGroups.js';
	import { findCalculator, prefillHref } from '#lib/calculators/index.js';
	import { loanOfficer } from '#lib/calculators/helpLinks.js';
	import { fixNumbers, MIN_CASH_FLOW } from '../analyze/fixNumbers.js';

	let { deal } = $props();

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

	const PANELS = {
		'': '',
		follow: 'Follow up',
		contact: 'Contact',
		numbers: 'Numbers',
		offer: 'Offer'
	};

	let panel = $state('');
	let editing = $state(false);
	let draft = $state({ market: 'on', role: 'agent', name: '', phone: '', email: '' });
	let adding = $state(false);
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
	const stageLabel = $derived(MENU_STAGES.find((s) => s.id === markOf(deal.stage))?.label ?? '');
	const market = $derived(deal.market ?? 'on');
	const contact = $derived(deal.contact);
	const who = $derived(
		contact?.name || (contact ? ROLE_NAMES[contact.role].toLowerCase() : 'the contact')
	);
	const followUps = $derived(reminders.forDeal(deal.id));
	const due = $derived(reminders.due.filter((r) => r.dealId === deal.id));
	const upcoming = $derived(followUps.length > due.length);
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

	const followUpLine = $derived(
		followUps.length
			? [
					`${followUps[0].title} · ${whenText(followUps[0].at)}`,
					followUps.length > 1 && `${followUps.length - 1} more`
				]
					.filter(Boolean)
					.join(' · ')
			: 'Set a reminder'
	);
	const offerLine = $derived(
		deal.stage === 'escrow'
			? 'Accepted, in escrow'
			: offer?.amount
				? `You offered ${money(offer.amount)}`
				: 'Get help writing one'
	);

	function show(next) {
		picking = false;
		adding = false;
		editing = false;
		if (next === 'contact' && !contact) startEdit();
		panel = next;
	}

	const roleIn = (where, role) =>
		ROLES[where].some((r) => r.id === role) ? role : ROLES[where][0].id;

	function startEdit() {
		draft = { market, name: '', phone: '', email: '', ...contact };
		draft.role = roleIn(market, draft.role);
		editing = true;
	}

	function pickMarket(where) {
		draft.market = where;
		draft.role = roleIn(where, draft.role);
	}

	function saveContact(event) {
		event.preventDefault();
		const { market: where, ...person } = draft;
		setMarket(deal.id, where);
		setContact(deal.id, person);
		editing = false;
		panel = '';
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
		const overdue = due.map((r) => r.id);
		const saved = addReminder({
			dealId: deal.id,
			title,
			place: deal.title,
			href: watchlistHref(deal.id),
			at
		});
		if (!saved) return;
		overdue.forEach(completeReminder);
		panel = '';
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
	}

	function underContract() {
		setRecord(deal.id, 'offer', { ...(offer ?? {}), status: 'Accepted' });
		setStage(deal.id, 'escrow');
	}
</script>

{#snippet chevron()}<Icon name="chevron-right" size={16} />{/snippet}

<div class="rec">
	<div class="rec__card"><SharedDealCard {calculation} createdAt={deal.addedAt} /></div>
	<div class="rec__parts">
		<div class="rec__part">
			<ListRow
				title="Follow up"
				sub={followUpLine}
				divider={false}
				onclick={() => show('follow')}
				trailing={chevron}
			/>
			{#if due.length}
				<Button
					variant="tint"
					size="compact"
					aria-label="Done: {due[0].title}"
					onclick={() => completeReminder(due[0].id)}><Icon name="check" size={16} /> Done</Button
				>
			{/if}
		</div>
		<div class="rec__part">
			<ListRow
				title="Contact"
				sub={contact
					? `${contact.name || 'No name yet'} · ${ROLE_NAMES[contact.role]}`
					: 'Add an agent or owner'}
				divider={false}
				onclick={() => show('contact')}
				trailing={chevron}
			/>
			{#if contact?.phone}
				<Button
					variant="tint"
					size="compact"
					aria-label="Call {who}"
					href="tel:{digits(contact.phone)}">Call</Button
				>
			{/if}
		</div>
		<div class="rec__part">
			<ListRow
				title="Numbers"
				sub={payoffLine(deal).text || 'Not run yet'}
				divider={false}
				onclick={() => show('numbers')}
				trailing={chevron}
			/>
		</div>
		<div class="rec__part">
			<ListRow
				title="Offer"
				sub={offerLine}
				divider={false}
				onclick={() => show('offer')}
				trailing={chevron}
			/>
		</div>
		<div class="rec__part">
			<ListRow title="Stage" sub={stageLabel} divider={false} />
			<StageMenu
				stages={MENU_STAGES}
				value={markOf(deal.stage)}
				onchange={(mark) => setStage(deal.id, stageOfMark(mark))}
				removeLabel="Remove from Watchlist"
				onremove={() => removeDeal(deal.id)}
			/>
		</div>
	</div>
</div>

<Sheet open={!!panel} label={PANELS[panel]} onclose={() => (panel = '')}>
	<div class="rec__sheet">
		<SheetHeader title={PANELS[panel]} onclose={() => (panel = '')} />
		<p class="rec__note">{deal.title}</p>
		{#if panel === 'follow'}
			{#each followUps as reminder (reminder.id)}
				<div class="rec__line">
					<span><b>{reminder.title}</b> · {whenText(reminder.at)}</span>
					<Button
						variant="tint"
						size="compact"
						aria-label="Done: {reminder.title}"
						onclick={() => completeReminder(reminder.id)}
						><Icon name="check" size={16} /> Done</Button
					>
				</div>
			{/each}
			{#if picking}
				<form class="rec__form" onsubmit={savePicked}>
					<Input label="What to do" bind:value={remindText} />
					<Input label="When" type="datetime-local" bind:value={remindAt} />
					<div class="rec__row">
						<Button variant="primary" size="compact" type="submit">Set reminder</Button>
						<Button variant="tint" size="compact" onclick={() => (picking = false)}>Cancel</Button>
					</div>
				</form>
			{:else if upcoming && !adding}
				<Button variant="link" size="compact" onclick={() => (adding = true)}
					>Add another reminder</Button
				>
			{:else}
				<span class="rec__note"
					>{due.length
						? 'Not done yet? Remind me again:'
						: `Remind me to reach out to ${who}:`}</span
				>
				<div class="rec__row">
					<Button variant="tint" size="compact" onclick={() => remind(daysOut(1))}>Tomorrow</Button>
					<Button variant="tint" size="compact" onclick={() => remind(daysOut(3))}>In 3 days</Button
					>
					<Button variant="tint" size="compact" onclick={() => remind(daysOut(7))}>Next week</Button
					>
					<Button variant="link" size="compact" onclick={openPicker}>Pick a time</Button>
				</div>
			{/if}
		{:else if panel === 'contact'}
			{#if editing}
				<form class="rec__form" onsubmit={saveContact}>
					<SegmentedControl
						size="small"
						label="Where it’s listed"
						options={MARKETS}
						active={draft.market}
						onchange={pickMarket}
					/>
					{#if ROLES[draft.market].length > 1}
						<SegmentedControl
							size="small"
							label="Who you’re talking to"
							options={ROLES[draft.market]}
							active={draft.role}
							onchange={(role) => (draft.role = role)}
						/>
					{/if}
					<Input label="Name" bind:value={draft.name} autocomplete="name" />
					<Input label="Phone" type="tel" bind:value={draft.phone} autocomplete="tel" />
					<Input label="Email" type="email" bind:value={draft.email} autocomplete="email" />
					<div class="rec__row">
						<Button variant="primary" size="compact" type="submit">Save contact</Button>
						<Button variant="tint" size="compact" onclick={() => (panel = '')}>Cancel</Button>
					</div>
				</form>
			{:else if contact}
				<span><b>{contact.name || 'No name yet'}</b> · {ROLE_NAMES[contact.role]}</span>
				<div class="rec__row">
					{#if contact.phone}
						<Button variant="tint" size="compact" href="tel:{digits(contact.phone)}">Call</Button>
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
			{:else}
				<Button variant="tint" size="compact" onclick={startEdit}
					><Icon name="plus" size={16} />
					{market === 'on' ? 'Add the agent or owner' : 'Add the owner or wholesaler'}</Button
				>
			{/if}
		{:else if panel === 'numbers'}
			<div class="rec__sheet-card">
				<SharedDealCard {calculation} createdAt={deal.addedAt} />
			</div>
			<div class="rec__row">
				<Button variant="tint" size="compact" href={runHref}
					><Icon name="calculator" size={16} /> Run the numbers</Button
				>
				<Button variant="link" size="compact" href={calcLink('max-offer')}>Max offer</Button>
				<Button variant="link" size="compact" href={calcLink('better-than-cash-flow')}
					>Better than cash flow</Button
				>
			</div>
		{:else if panel === 'offer'}
			{#if deal.stage === 'escrow' || deal.stage === 'prep'}
				<span class="rec__note">Your escrow steps have started in the deal funnel.</span>
				<div class="rec__row">
					<Button variant="primary" size="compact" href="/deals/{encodeURIComponent(deal.id)}"
						>Open escrow steps</Button
					>
				</div>
			{:else if offer?.amount}
				<span class="rec__note">You offered <b>{money(offer.amount)}</b>.</span>
				<div class="rec__row">
					<Button variant="primary" size="compact" onclick={underContract}
						>We’re under contract</Button
					>
					<Button variant="tint" size="compact" href={loanOfficer.href}>Get pre-approved</Button>
					<Button variant="tint" size="compact" href={AGENT_HREF}>Connect me with an agent</Button>
				</div>
			{:else if offerStep === ''}
				<Button variant="tint" size="compact" onclick={() => (offerStep = 'ask')}
					>Help me write an offer</Button
				>
			{:else if offerStep === 'ask'}
				<b>Do you have a price in mind?</b>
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
						<Button variant="tint" size="compact" onclick={() => (offerStep = 'ask')}>Back</Button>
					</div>
				</form>
			{:else if offerStep === 'help' && fix}
				{@const price = Number(fix.patch.price)}
				<b>Offer about {money(price)}</b>
				<span class="rec__note">
					{#if fix.fixed && !fix.changes.length}
						It already keeps at least {money(MIN_CASH_FLOW)} a month at this price. You could offer less
						and still have room.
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
					<Button variant="tint" size="compact" href={AGENT_HREF}>Connect me with an agent</Button>
				</div>
			{/if}
		{/if}
	</div>
</Sheet>

<style>
	.rec {
		display: grid;
		gap: var(--rt-space-5);
		color: var(--rt-ink);
	}
	.rec__card {
		display: none;
	}
	@media (min-width: 60rem) {
		.rec {
			grid-template-columns: 22rem minmax(0, 1fr);
			align-items: start;
			gap: var(--rt-space-6);
		}
		.rec__card {
			display: block;
		}
		.rec__sheet-card {
			display: none;
		}
	}
	.rec__parts {
		min-width: 0;
	}
	.rec__part {
		display: flex;
		align-items: center;
		gap: var(--rt-space-4);
		padding: var(--rt-space-2) 0;
		border-top: 1px solid var(--rt-line);
	}
	.rec__part:first-child {
		border-top: 0;
	}
	.rec__part > :global(.rt-list-row) {
		flex: 1;
		min-width: 0;
	}
	.rec__sheet {
		display: flex;
		flex-direction: column;
		align-items: stretch;
		gap: var(--rt-space-4);
		padding: var(--rt-space-5);
	}
	.rec__line {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	.rec__note {
		margin: 0;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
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
	}
	.rec__changes {
		margin: 0;
		padding-left: var(--rt-space-5);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
</style>
