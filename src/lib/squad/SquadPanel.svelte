<script>
	import Avatar from '#lib/components/Avatar/Avatar.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import { listManagers, markets as managerMarkets } from '#lib/landlord/data.js';
	import { ROLES, SAMPLE_PROS, addMember, removeMember, searchPros } from './squad.js';

	let { squad, onchange } = $props();

	let finding = $state('');
	let query = $state('');
	let managers = $state([]);
	let managersLoaded = false;

	const role = $derived(ROLES.find((r) => r.id === finding));
	const pros = $derived([...managers, ...SAMPLE_PROS]);
	const results = $derived(searchPros(pros, { role: finding, query }));
	const inSquad = (id) => squad.members.some((m) => m.id === id);

	async function loadManagers() {
		if (managersLoaded) return;
		managersLoaded = true;
		const found = await Promise.all(managerMarkets.map((m) => listManagers(m.id)));
		managers = found
			.flat()
			.map((m) => ({ id: `manager:${m.id}`, role: 'manager', name: m.name, market: m.market }));
	}

	function find(id) {
		query = '';
		finding = id;
		if (id === 'manager') loadManagers();
	}

	function add(pro) {
		onchange?.(addMember(pro));
	}

	function remove(id) {
		onchange?.(removeMember(id));
	}
</script>

<section class="squad" aria-label="Your squad">
	<SectionHead title="Your squad" level={2} size="title" />
	<p class="squad__intro">Your core four. Find them once, then assign them to deals.</p>
	<ul class="squad__roles">
		{#each ROLES as r (r.id)}
			{@const people = squad.members.filter((m) => m.role === r.id)}
			<li class="squad__role">
				<div class="squad__role-head">
					<span class="squad__role-words">
						<b>{r.label}</b>
						<span>{r.job}</span>
					</span>
					<Button variant="tint" size="compact" onclick={() => find(r.id)}>Find</Button>
				</div>
				{#each people as person (person.id)}
					<div class="squad__person">
						<span class="squad__name">
							<Avatar size={28} seed={person.name} alt="" />
							{person.name}
						</span>
						<Button variant="link" size="compact" onclick={() => remove(person.id)}>Remove</Button>
					</div>
				{/each}
			</li>
		{/each}
	</ul>
</section>

<Sheet
	open={!!finding}
	label={role ? `Find a ${role.label.toLowerCase()}` : ''}
	closeLabel="Done"
	onclose={() => (finding = '')}
>
	{#if role}
		<div class="squad__find">
			<SectionHead title="Find a {role.label.toLowerCase()}" level={2} size="title" />
			<Input kind="search" label="Search by name or market" bind:value={query} />
			{#if results.length}
				<ul class="squad__results">
					{#each results as pro (pro.id)}
						<li class="squad__person">
							<span class="squad__name">
								<Avatar size={32} seed={pro.name} alt="" />
								<span class="squad__role-words">
									<b>{pro.name}</b>
									<span>{pro.market}</span>
								</span>
							</span>
							{#if inSquad(pro.id)}
								<Button variant="outline" size="compact" disabled>In your squad</Button>
							{:else}
								<Button variant="primary" size="compact" onclick={() => add(pro)}>Add</Button>
							{/if}
						</li>
					{/each}
				</ul>
			{:else}
				<p class="squad__intro">No one matches “{query}”.</p>
			{/if}
			<p class="squad__note">
				Names marked “Sample” are placeholders until member pros can list themselves.
			</p>
			<Button variant="outline" onclick={() => (finding = '')}>Done</Button>
		</div>
	{/if}
</Sheet>

<style>
	.squad,
	.squad__find {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		min-width: 0;
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.squad__intro,
	.squad__note {
		margin: 0;
		color: var(--rt-ink-2);
	}
	.squad__note {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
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
	.squad__person {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--rt-space-3);
	}
	.squad__results .squad__person {
		padding: var(--rt-space-3) 0;
		border-bottom: 1px solid var(--rt-line);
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
