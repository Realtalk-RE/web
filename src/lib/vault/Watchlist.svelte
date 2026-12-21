<script>
	import { onMount } from 'svelte';
	import { useClerkContext } from 'svelte-clerk';
	import Button from '#lib/components/Button/Button.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SheetHeader from '#lib/components/SheetHeader/SheetHeader.svelte';
	import SharedDealCard from './SharedDealCard.svelte';
	import { dealCardCalculation } from './dealCard.js';
	import StageMenu from '#lib/components/StageMenu/StageMenu.svelte';
	import StatStrip from '#lib/components/StatStrip/StatStrip.svelte';
	import AddPropertyForm from '#lib/components/AddPropertyForm/AddPropertyForm.svelte';
	import { lookupProperty } from '#lib/listings/data.js';
	import {
		canSave,
		saveProperty,
		SIGN_UP_HREF,
		tidyAddress
	} from '#lib/calculators/savedProperties.js';
	import {
		listDeals,
		markOf,
		MENU_STAGES,
		onDealChange,
		removeDeal,
		setContact,
		setStage,
		stageOfMark,
		trackResult,
		untrackedResults
	} from './deals.js';
	import { addReminder, removeReminder, reminders, whenText } from './reminders.svelte.js';

	const HOUSE_ART = '/design/homes/mesa-ranch.svg';

	const ctx = useClerkContext();
	let deals = $state([]);
	let recent = $state([]);
	let mounted = $state(false);
	let adding = $state(false);
	let contactFor = $state(null);
	let editing = $state(false);
	let reminding = $state(false);
	let remindAt = $state('');
	let remindText = $state('');
	let draft = $state({ role: 'agent', name: '', email: '', phone: '' });

	const member = $derived(mounted && canSave(!!ctx.auth.userId));
	const amount = (value) => {
		const n = Number(String(value ?? '').replace(/[^0-9.]/g, ''));
		return Number.isFinite(n) && n > 0 ? n : 0;
	};
	const money = (n) => (n ? `$${Math.round(n).toLocaleString('en-US')}` : '—');
	const dealHref = (deal) => `/deals/${encodeURIComponent(deal.id)}`;
	const placeOf = (title) => title.split(',').slice(1).join(',').trim();
	const streetOf = (title) => title.split(',')[0].trim();
	const addedText = (at) => {
		const date = at ? new Date(at) : null;
		return date && !Number.isNaN(date.getTime())
			? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
			: '—';
	};

	const homes = $derived(
		deals
			.filter((deal) => deal.stage === 'watch')
			.map((deal) => ({
				id: deal.id,
				title: deal.kind === 'property' ? streetOf(deal.title) : deal.title,
				sub: deal.kind === 'property' ? placeOf(deal.title) : deal.sub,
				image: deal.image || HOUSE_ART,
				href: dealHref(deal),
				price: amount(deal.numbers?.price),
				rent: amount(deal.numbers?.rent),
				added: String(deal.addedAt ?? ''),
				address: deal.kind === 'property' ? deal.title : '',
				contact: deal.contact,
				deal
			}))
	);

	let receiptFor = $state(null);
	const shownCard = $derived(receiptFor ? dealCardCalculation(receiptFor) : null);

	const sorted = $derived(
		[...homes].sort((x, y) => String(y.added).localeCompare(String(x.added)))
	);
	const ROLES = [
		{ id: 'agent', label: 'Agent' },
		{ id: 'owner', label: 'Owner' }
	];
	const roleName = (role) => (role === 'owner' ? 'Owner' : 'Real estate agent');
	const current = $derived(contactFor ? homes.find((h) => h.id === contactFor) : null);
	const telHref = (phone) => `tel:${phone.replace(/[^0-9+]/g, '')}`;

	const priced = $derived(homes.filter((home) => home.price));
	const rented = $derived(homes.filter((home) => home.rent));
	const stats = $derived([
		{ label: 'Homes', value: String(homes.length) },
		{
			label: 'Avg price',
			value: money(priced.reduce((sum, h) => sum + h.price, 0) / (priced.length || 1))
		},
		{
			label: 'Avg rent / mo',
			value: money(rented.reduce((sum, h) => sum + h.rent, 0) / (rented.length || 1))
		}
	]);

	function openContact(home) {
		contactFor = home.id;
		editing = !home.contact;
		draft = { role: 'agent', name: '', email: '', phone: '', ...(home.contact ?? {}) };
	}

	function closeContact() {
		contactFor = null;
		editing = false;
		reminding = false;
	}

	function tomorrowMorning() {
		const d = new Date();
		d.setDate(d.getDate() + 1);
		d.setHours(9, 0, 0, 0);
		const pad = (n) => String(n).padStart(2, '0');
		return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T09:00`;
	}

	function openReminder() {
		const who =
			current?.contact?.name || (current?.contact?.role === 'agent' ? 'the agent' : 'the owner');
		remindAt = tomorrowMorning();
		remindText = `Follow up with ${who}`;
		editing = false;
		reminding = true;
	}

	function saveReminder(event) {
		event.preventDefault();
		const made = addReminder({
			dealId: current.id,
			title: remindText,
			place: current.address || current.title,
			href: '/deals/watchlist',
			at: remindAt
		});
		if (made) reminding = false;
	}

	function saveContact(event) {
		event.preventDefault();
		setContact(contactFor, draft);
		refresh();
		editing = false;
	}

	function refresh() {
		deals = listDeals();
		recent = untrackedResults();
	}

	function move(home, mark) {
		setStage(home.id, stageOfMark(mark));
		refresh();
	}

	function pass(home) {
		removeDeal(home.id);
		refresh();
	}

	function track(result) {
		trackResult(result);
		refresh();
	}

	function fullAddress(found) {
		const region = [found.state, found.zipCode].filter(Boolean).join(' ');
		return tidyAddress(
			[found.address || found.title, found.city, region].filter(Boolean).join(', ')
		);
	}

	function addProperty(found) {
		saveProperty({
			address: fullAddress(found),
			price: found.price ? String(found.price) : '',
			rent: found.rentEstimate ? String(found.rentEstimate) : '',
			image: found.imageUrl ?? '',
			details: {
				bedrooms: found.bedrooms,
				bathrooms: found.bathrooms,
				squareFeet: found.squareFeet,
				propertyType: found.propertyType
			}
		});
		adding = false;
		refresh();
	}

	onMount(() => {
		mounted = true;
		refresh();
		return onDealChange(refresh);
	});
</script>

<div class="watch">
	<div class="watch__top">
		<Button
			variant="primary"
			href={member ? undefined : SIGN_UP_HREF}
			onclick={member ? () => (adding = true) : undefined}
			><Icon name="plus" size={18} /> Add a property</Button
		>
	</div>

	{#if mounted && homes.length}
		<StatStrip {stats} />
		<section class="watch__homes" aria-label="Homes on your Watchlist">
			<Card padding="0" plainOnPhone flat>
				<div class="watch__body">
					<div class="watch__head">
						<h2>Homes you’re watching</h2>
						<span class="watch__note"
							>Open a home to work the deal, or use its stage button to move it to Analyze.</span
						>
					</div>
					<div class="watch__table">
						<table>
							<caption>Homes on your Watchlist</caption>
							<thead>
								<tr>
									<th scope="col">Home</th>
									<th scope="col" class="watch__wide">Price</th>
									<th scope="col" class="watch__wide">Rent / mo</th>
									<th scope="col" class="watch__wide">Saved</th>
									<th scope="col">Contact details</th>
									<th scope="col">Stage</th>
								</tr>
							</thead>
							<tbody>
								{#each sorted as home (home.id)}
									<tr>
										<th scope="row">
											<a class="watch__house" href={home.href}>
												<img src={home.image} alt="" />
												<span class="watch__words">
													<b>{home.title}</b>
													<span>{home.sub}</span>
												</span>
											</a>
											{#if home.deal.calc}
												<Button
													variant="tint"
													size="compact"
													onclick={() => (receiptFor = home.deal)}
													><Icon name="receipt" size={16} /> Deal card</Button
												>
											{/if}
										</th>
										<td class="watch__wide watch__figure">{money(home.price)}</td>
										<td class="watch__wide watch__figure">{money(home.rent)}</td>
										<td class="watch__wide">{addedText(home.added)}</td>
										<td>
											<Button
												variant={home.contact ? 'tint' : 'secondary'}
												size="compact"
												onclick={() => openContact(home)}
												><Icon name={home.contact ? 'account' : 'plus'} size={16} />
												{home.contact?.name ||
													(home.contact ? roleName(home.contact.role) : 'Add contact')}</Button
											>
										</td>
										<td>
											<StageMenu
												stages={MENU_STAGES}
												value={markOf('watch')}
												onchange={(mark) => move(home, mark)}
												removeLabel="Pass"
												onremove={() => pass(home)}
											/>
										</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
				</div>
			</Card>
		</section>
	{:else if mounted}
		<EmptyState
			title="No homes on your Watchlist yet"
			icon="eye"
			note="Add a property you’re keeping an eye on, or save one from a calculator."
		/>
	{/if}

	{#if recent.length}
		<section class="watch__saved" aria-labelledby="watch-saved">
			<h2 id="watch-saved">Saved properties</h2>
			<p class="watch__note">
				Numbers you ran in the calculators that aren’t on your Watchlist yet.
			</p>
			<ul class="watch__results">
				{#each recent as r (r.at)}
					<li class="watch__result">
						<span class="watch__result-name">{r.name}</span>
						<span class="watch__note">{r.label}: <b>{r.value}</b></span>
						<Button variant="tint" size="compact" onclick={() => track(r)}>Add to Watchlist</Button>
					</li>
				{/each}
			</ul>
		</section>
	{/if}
</div>

<Sheet open={!!shownCard} onclose={() => (receiptFor = null)} placement="center" label="Deal card">
	{#if shownCard}
		<div class="watch__receipt">
			<SheetHeader title="Deal card" onclose={() => (receiptFor = null)} />
			<SharedDealCard calculation={shownCard} createdAt={receiptFor.addedAt} />
		</div>
	{/if}
</Sheet>

<Sheet open={!!current} onclose={closeContact} placement="center" label="Contact details">
	{#if current}
		<div class="watch__dialog">
			<SheetHeader title="Contact details" onclose={closeContact} />
			<div class="watch__home">
				<img src={current.image} alt="" />
				<span class="watch__words">
					<b>{current.title}</b>
					<span>{current.address || current.sub}</span>
				</span>
			</div>
			{#if reminding}
				<form class="watch__form" onsubmit={saveReminder}>
					<Input label="When" type="datetime-local" bind:value={remindAt} />
					<Input label="What to do" bind:value={remindText} />
					<div class="watch__actions">
						<Button type="submit" disabled={!remindAt || !remindText.trim()}
							><Icon name="bell" size={16} /> Save reminder</Button
						>
						<Button variant="tint" onclick={() => (reminding = false)}>Cancel</Button>
					</div>
				</form>
			{:else if editing}
				<form class="watch__form" onsubmit={saveContact}>
					<SegmentedControl
						options={ROLES}
						active={draft.role}
						onchange={(id) => (draft.role = id)}
						label="Who is this?"
					/>
					<Input label="Name" autocomplete="name" bind:value={draft.name} />
					<Input label="Email" type="email" autocomplete="email" bind:value={draft.email} />
					<Input label="Phone" type="tel" autocomplete="tel" bind:value={draft.phone} />
					<div class="watch__actions">
						<Button
							type="submit"
							disabled={!draft.name.trim() && !draft.email.trim() && !draft.phone.trim()}
							>Save contact</Button
						>
						{#if current.contact}
							<Button variant="tint" onclick={() => (editing = false)}>Cancel</Button>
						{:else}
							<Button variant="tint" onclick={openReminder}
								><Icon name="bell" size={16} /> Set reminder</Button
							>
						{/if}
					</div>
				</form>
			{:else if current.contact}
				<dl class="watch__contact">
					<div>
						<dt>{roleName(current.contact.role)}</dt>
						<dd>{current.contact.name || '—'}</dd>
					</div>
					<div>
						<dt>Email</dt>
						<dd>
							{#if current.contact.email}<a href="mailto:{current.contact.email}"
									>{current.contact.email}</a
								>{:else}—{/if}
						</dd>
					</div>
					<div>
						<dt>Phone</dt>
						<dd>
							{#if current.contact.phone}<a href={telHref(current.contact.phone)}
									>{current.contact.phone}</a
								>{:else}—{/if}
						</dd>
					</div>
				</dl>
				<div class="watch__actions">
					<Button onclick={openReminder}><Icon name="bell" size={16} /> Set reminder</Button>
					<Button variant="tint" onclick={() => (editing = true)}
						><Icon name="text-left" size={16} /> Edit contact</Button
					>
				</div>
			{/if}
			{#if !reminding && reminders.forDeal(current.id).length}
				<ul class="watch__reminders" aria-label="Reminders for this home">
					{#each reminders.forDeal(current.id) as r (r.id)}
						<li>
							<Icon name="bell" size={16} />
							<span class="watch__words">
								<b>{r.title}</b>
								<span>{whenText(r.at)}</span>
							</span>
							<Button variant="ghost-quiet" size="compact" onclick={() => removeReminder(r.id)}
								>Remove</Button
							>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	{/if}
</Sheet>

<Sheet bind:open={adding} placement="center" label="Add a property">
	<div class="watch__dialog">
		<SheetHeader title="Add a property" onclose={() => (adding = false)} />
		<AddPropertyForm
			plain
			cancelLabel="Cancel"
			onlookup={lookupProperty}
			onsave={addProperty}
			oncancel={() => (adding = false)}
		/>
	</div>
</Sheet>

<style>
	.watch__receipt {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-5);
		max-height: 85dvh;
		overflow-y: auto;
	}
	.watch {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-6);
	}
	.watch__top {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	.watch__body {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding-block: var(--rt-space-3);
	}
	.watch__head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: var(--rt-space-3);
		padding: 0 var(--rt-space-4);
	}
	.watch h2 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-weight-semibold);
	}
	.watch__note {
		margin: 0;
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.watch__note b {
		color: var(--rt-ink);
	}
	.watch__saved {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
	}
	.watch__results {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(15rem, 1fr));
		gap: var(--rt-space-3);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.watch__result {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-2);
		padding: var(--rt-space-4);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow: inset 0 0 0 1px var(--rt-line);
	}
	.watch__result-name {
		font-weight: var(--rt-weight-semibold);
	}
	.watch__table {
		overflow-x: auto;
		font-variant-numeric: tabular-nums;
	}
	.watch__table table {
		width: 100%;
		border-collapse: collapse;
	}
	.watch__table caption {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}
	.watch__table thead tr {
		background: var(--rt-wash);
	}
	.watch__table thead th {
		height: var(--rt-space-6);
		padding: 0 var(--rt-space-3);
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
		text-align: start;
		white-space: nowrap;
	}
	.watch__table tbody tr {
		border-top: 1px solid var(--rt-line);
	}
	.watch__table tbody tr:first-child {
		border-top: 0;
	}
	@media (hover: hover) {
		.watch__table tbody tr:hover {
			background: var(--rt-wash);
		}
	}
	.watch__table tbody th,
	.watch__table td {
		padding: var(--rt-space-2) var(--rt-space-3);
		font-weight: inherit;
		text-align: start;
	}
	.watch__figure {
		font-weight: var(--rt-weight-semibold);
	}
	.watch__house,
	.watch__home {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		color: inherit;
		text-decoration: none;
	}
	.watch__house img {
		flex: none;
		width: var(--rt-space-6);
		height: var(--rt-space-6);
		border-radius: var(--rt-radius-pill);
		object-fit: cover;
	}
	.watch__home img {
		flex: none;
		width: var(--rt-space-8);
		height: var(--rt-space-8);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		object-fit: cover;
	}
	.watch__words {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.watch__words b {
		font-weight: var(--rt-weight-semibold);
	}
	.watch__words span {
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.watch__form,
	.watch__contact {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		margin: 0;
	}
	.watch__contact div {
		display: flex;
		justify-content: space-between;
		gap: var(--rt-space-3);
		padding-bottom: var(--rt-space-3);
		border-bottom: 1px solid var(--rt-line);
	}
	.watch__contact dt {
		color: var(--rt-ink-2);
	}
	.watch__contact dd {
		margin: 0;
		font-weight: var(--rt-weight-semibold);
		text-align: end;
		overflow-wrap: anywhere;
	}
	.watch__contact a {
		color: var(--rt-blue);
	}
	.watch__reminders {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.watch__reminders li {
		display: flex;
		align-items: center;
		gap: var(--rt-space-3);
		color: var(--rt-blue);
	}
	.watch__reminders .watch__words {
		flex: 1;
		color: var(--rt-ink);
	}
	.watch__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
	.watch__dialog {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
		padding: var(--rt-space-5);
	}
	@media (max-width: 767px) {
		.watch__wide {
			display: none;
		}
		.watch__table thead th,
		.watch__table tbody th,
		.watch__table td {
			padding-inline: var(--rt-space-1);
		}
		.watch__house {
			gap: var(--rt-space-2);
		}
		.watch__house .watch__words > * {
			max-width: 8rem;
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
		}
		.watch__head {
			padding: 0;
		}
	}
</style>
