<script>
	import { useClerkContext } from 'svelte-clerk';
	import Avatar from '#lib/components/Avatar/Avatar.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Select from '#lib/components/Select/Select.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import Tag from '#lib/components/Tag/Tag.svelte';
	import { searchPros } from './api.js';
	import {
		MARKETS,
		ROLES,
		SIGN_UP_HREF,
		STATE_LABEL,
		inviteFor,
		marketLabel,
		peopleByRole,
		roleLabel
	} from './squad.js';
	import { squad } from './squad.svelte.js';

	const ctx = useClerkContext();
	const ready = $derived(!!ctx.isLoaded);
	const signedIn = $derived(!!ctx.auth?.userId);

	let finding = $state('');
	let query = $state('');
	let results = $state([]);
	let searching = $state(false);
	let searchError = $state('');
	let listing = $state(false);
	let draft = $state({ role: '', name: '', market: '' });

	const role = $derived(ROLES.find((r) => r.id === finding));
	const findTitle = (r) => {
		const name = r.label.toLowerCase();
		return `Find ${/^[aeiou]/.test(name) ? 'an' : 'a'} ${name}`;
	};
	const describe = (person) =>
		[roleLabel(person.role), marketLabel(person.market)].filter(Boolean).join(' · ');

	$effect(() => {
		if (ready && signedIn) squad.load();
	});

	$effect(() => {
		if (!finding || !signedIn) return;
		const words = query;
		const pick = finding;
		const timer = setTimeout(() => runSearch(pick, words), 250);
		return () => clearTimeout(timer);
	});

	async function runSearch(pick, words) {
		searching = true;
		searchError = '';
		try {
			results = await searchPros({ role: pick, query: words });
		} catch (err) {
			results = [];
			searchError = err instanceof Error ? err.message : 'Something went wrong.';
		} finally {
			searching = false;
		}
	}

	function find(id) {
		query = '';
		results = [];
		finding = id;
	}

	async function sendInvite(pro) {
		if (await squad.invite(pro.id)) runSearch(finding, query);
	}

	function startListing() {
		const pro = squad.me;
		draft = {
			role: roleLabel(pro?.role ?? ''),
			name: pro?.name ?? '',
			market: marketLabel(pro?.market ?? '')
		};
		listing = true;
	}

	async function saveListing(event) {
		event.preventDefault();
		const ok = await squad.saveMe({
			role: ROLES.find((r) => r.label === draft.role)?.id ?? '',
			name: draft.name,
			market: MARKETS.find((m) => m.label === draft.market)?.id ?? ''
		});
		if (ok) listing = false;
	}
</script>

<section class="squad" aria-label="Your squad">
	<SectionHead title="Your squad" level={2} size="title" />
	{#if !ready}
		<p class="squad__intro">Loading your squad…</p>
	{:else if !signedIn}
		<p class="squad__intro">
			Your core four: agent, lender, contractor and property manager. Invite real RealTalk pros and
			put them on your deals.
		</p>
		<Button variant="primary" href={SIGN_UP_HREF}>Sign up free to build your squad</Button>
	{:else}
		<p class="squad__intro">Your core four. Invite them once, then assign them to deals.</p>

		{#if squad.error}
			<p class="squad__error" role="alert">{squad.error}</p>
		{/if}

		{#if squad.received.length}
			<div class="squad__inbox" aria-label="Invites for you">
				<SectionHead title="Invites for you · {squad.received.length}" level={3} size="title" />
				{#each squad.received as invite (invite.id)}
					<div class="squad__person">
						<span class="squad__name">
							<Avatar size={32} src={invite.person.avatar} seed={invite.person.name} alt="" />
							<span class="squad__role-words">
								<b>{invite.person.name}</b>
								<span>Wants you in their squad</span>
							</span>
						</span>
						<span class="squad__actions">
							<Button
								variant="primary"
								size="compact"
								disabled={squad.busy === invite.id}
								onclick={() => squad.accept(invite.id)}>Accept</Button
							>
							<Button
								variant="link"
								size="compact"
								disabled={squad.busy === invite.id}
								onclick={() => squad.decline(invite.id)}>Decline</Button
							>
						</span>
					</div>
				{/each}
			</div>
		{/if}

		<ul class="squad__roles">
			{#each ROLES as r (r.id)}
				{@const people = peopleByRole(squad.data, r.id)}
				<li class="squad__role">
					<div class="squad__role-head">
						<span class="squad__role-words">
							<b>{r.label}</b>
							<span>{r.job}</span>
						</span>
						<Button variant="tint" size="compact" onclick={() => find(r.id)}>Find</Button>
					</div>
					{#each people as invite (invite.id)}
						<div class="squad__person">
							<span class="squad__name">
								<Avatar size={28} src={invite.person.avatar} seed={invite.person.name} alt="" />
								<span class="squad__role-words">
									<b>{invite.person.name}</b>
									<span>{STATE_LABEL[invite.status]}</span>
								</span>
							</span>
							<Button
								variant="link"
								size="compact"
								disabled={squad.busy === invite.id}
								onclick={() => squad.remove(invite.id)}
							>
								{invite.status === 'pending' ? 'Cancel' : 'Remove'}
							</Button>
						</div>
					{/each}
				</li>
			{/each}
		</ul>

		{#if squad.joined.length}
			<div class="squad__inbox" aria-label="Squads you’re on">
				<SectionHead title="Squads you’re on" level={3} size="title" />
				{#each squad.joined as invite (invite.id)}
					<div class="squad__person">
						<span class="squad__name">
							<Avatar size={28} src={invite.person.avatar} seed={invite.person.name} alt="" />
							<b>{invite.person.name}</b>
						</span>
						<Button
							variant="link"
							size="compact"
							disabled={squad.busy === invite.id}
							onclick={() => squad.remove(invite.id)}>Leave</Button
						>
					</div>
				{/each}
			</div>
		{/if}

		<div class="squad__pro">
			{#if squad.me}
				<span class="squad__role-words">
					<b>You’re listed as a pro</b>
					<span>{squad.me.name} · {describe(squad.me)}</span>
				</span>
				<span class="squad__actions">
					<Button variant="link" size="compact" onclick={startListing}>Edit</Button>
					<Button
						variant="link"
						size="compact"
						disabled={squad.busy === 'me'}
						onclick={() => squad.removeMe()}>Stop listing</Button
					>
				</span>
			{:else}
				<span class="squad__role-words">
					<b>Are you a pro?</b>
					<span>List yourself so investors can invite you.</span>
				</span>
				<Button variant="outline" size="compact" onclick={startListing}>List yourself</Button>
			{/if}
		</div>
	{/if}
</section>

<Sheet
	open={!!finding}
	fit
	label={role ? findTitle(role) : ''}
	closeLabel="Done"
	onclose={() => (finding = '')}
>
	{#if role}
		<div class="squad__find">
			<SectionHead title={findTitle(role)} level={2} size="title" />
			<Input kind="search" label="Search by name or market" bind:value={query} />
			{#if searchError}
				<p class="squad__error" role="alert">{searchError}</p>
			{:else if results.length}
				<ul class="squad__results">
					{#each results as pro (pro.id)}
						{@const invite = inviteFor(squad.data, pro.id) ?? pro.invite}
						<li class="squad__person">
							<span class="squad__name">
								<Avatar size={32} src={pro.avatar} seed={pro.name} alt="" />
								<span class="squad__role-words">
									<b>{pro.name}</b>
									<span>{marketLabel(pro.market)}</span>
								</span>
							</span>
							{#if invite}
								<Tag label={STATE_LABEL[invite.status]} />
							{:else}
								<Button
									variant="primary"
									size="compact"
									disabled={squad.busy === pro.id}
									onclick={() => sendInvite(pro)}>Invite</Button
								>
							{/if}
						</li>
					{/each}
				</ul>
			{:else if !searching}
				<p class="squad__intro">
					{query.trim()
						? `No ${role.label.toLowerCase()} matches “${query.trim()}”.`
						: `No ${role.label.toLowerCase()} has listed themselves yet.`}
				</p>
			{/if}
			<p class="squad__note">They get an invite and join your squad once they accept.</p>
			<Button variant="outline" onclick={() => (finding = '')}>Done</Button>
		</div>
	{/if}
</Sheet>

<Sheet
	open={listing}
	fit
	label="List yourself as a pro"
	closeLabel="Cancel"
	onclose={() => (listing = false)}
>
	<form class="squad__find" onsubmit={saveListing}>
		<SectionHead title="List yourself as a pro" level={2} size="title" />
		<p class="squad__note">Investors on RealTalk can find you and invite you to their squad.</p>
		<Select label="Role" options={ROLES.map((r) => r.label)} bind:value={draft.role} />
		<Input label="Name investors see" autocomplete="name" bind:value={draft.name} />
		<Select label="Market" options={MARKETS.map((m) => m.label)} bind:value={draft.market} />
		{#if squad.error}
			<p class="squad__error" role="alert">{squad.error}</p>
		{/if}
		<span class="squad__actions">
			<Button
				variant="primary"
				type="submit"
				disabled={squad.busy === 'me' || !draft.role || !draft.market || !draft.name.trim()}
			>
				Save
			</Button>
			<Button variant="tertiary" onclick={() => (listing = false)}>Cancel</Button>
		</span>
	</form>
</Sheet>

<style>
	.squad,
	.squad__find,
	.squad__inbox {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		min-width: 0;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.squad__find {
		padding: var(--rt-space-5);
	}
	.squad__find .squad__intro,
	.squad__find .squad__error,
	.squad__note {
		width: 0;
		min-width: 100%;
	}
	.squad__intro,
	.squad__note,
	.squad__error {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.squad__note,
	.squad__error {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.squad__error {
		color: var(--rt-error);
	}
	.squad__inbox {
		padding-bottom: var(--rt-space-3);
		border-bottom: 1px solid var(--rt-line);
	}
	.squad__roles,
	.squad__results {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.squad__role {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		padding: var(--rt-space-3) 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.squad__role-head,
	.squad__person,
	.squad__pro {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	.squad__results .squad__person {
		padding: var(--rt-space-3) 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.squad__actions {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-2);
	}
	.squad__role-words {
		display: flex;
		flex-direction: column;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.squad__role-words b {
		font-weight: 600;
	}
	.squad__role-words span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.squad__name {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
		min-width: 0;
		overflow-wrap: anywhere;
	}
</style>
