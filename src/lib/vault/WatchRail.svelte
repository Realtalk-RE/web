<script>
	import { onMount } from 'svelte';
	import { useClerkContext } from 'svelte-clerk';
	import PeekList from '#lib/components/PeekList/PeekList.svelte';
	import { canSave, SIGN_UP_HREF } from '#lib/calculators/savedProperties.js';
	import { listDeals, onDealChange, setStage } from './deals.js';
	import { money, shortMoney, addedText, watchHomes } from './watchHomes.js';
	import { setWatchRail } from './watchRail.svelte.js';
	import AddPropertySheet from './AddPropertySheet.svelte';

	let { closable = true } = $props();

	const ctx = useClerkContext();
	let deals = $state([]);
	let mounted = $state(false);
	let adding = $state(false);

	const member = $derived(mounted && canSave(!!ctx.auth.userId));
	const refresh = () => (deals = listDeals());

	function sizeOf(details) {
		if (!details) return '';
		const bits = [
			details.bedrooms && `${details.bedrooms} bd`,
			details.bathrooms && `${details.bathrooms} ba`,
			details.squareFeet && `${Number(details.squareFeet).toLocaleString('en-US')} sq ft`
		];
		return bits.filter(Boolean).join(' · ');
	}

	function contactOf(contact) {
		if (!contact) return null;
		if (contact.email) return { icon: 'mail', label: 'Email', href: `mailto:${contact.email}` };
		if (contact.phone)
			return { icon: 'chat', label: 'Call', href: `tel:${contact.phone.replace(/[^0-9+]/g, '')}` };
		return null;
	}

	const items = $derived(
		watchHomes(deals).map((home) => {
			const reach = contactOf(home.contact);
			const size = sizeOf(home.details);
			return {
				id: home.id,
				title: home.title,
				note: shortMoney(home.price),
				image: home.image,
				href: home.href,
				sub: 'Open deal',
				actions: [
					{ icon: 'calculator', label: 'Run the numbers', href: home.numbersHref },
					...(reach ? [reach] : []),
					{
						icon: 'arrow-right',
						label: 'Move to Analyze',
						onclick: () => setStage(home.id, 'analyze')
					}
				],
				facts: [
					...(home.sub ? [{ icon: 'pin', label: 'Where', value: home.sub }] : []),
					...(home.price
						? [{ icon: 'currency-dollar', label: 'Price', value: money(home.price) }]
						: []),
					...(home.rent ? [{ icon: 'key', label: 'Rent / mo', value: money(home.rent) }] : []),
					...(size ? [{ icon: 'home', label: 'Size', value: size }] : []),
					...(home.contact?.name
						? [{ icon: 'account', label: 'Contact', value: home.contact.name }]
						: []),
					{ icon: 'clock', label: 'Saved', value: addedText(home.added) }
				],
				figure:
					home.price && home.rent
						? {
								label: 'Rent vs price',
								value: `${((home.rent / home.price) * 100).toFixed(2)}%`,
								note: 'Monthly rent as a share of the price, from your saved numbers'
							}
						: null
			};
		})
	);

	onMount(() => {
		mounted = true;
		refresh();
		return onDealChange(refresh);
	});
</script>

<PeekList
	title="Watchlist"
	{items}
	empty={mounted ? 'Add a home you’re keeping an eye on.' : ''}
	addLabel="Add a property"
	addHref={member || !mounted ? '' : SIGN_UP_HREF}
	onadd={() => (adding = true)}
	closeLabel={closable ? 'Hide Watchlist' : ''}
	onclose={() => setWatchRail(false)}
>
	{#snippet footer()}
		<a class="watch-rail__all" href="/deals/watchlist">See all, with contacts</a>
	{/snippet}
</PeekList>

<AddPropertySheet bind:open={adding} onadded={refresh} />

<style>
	.watch-rail__all {
		color: var(--rt-blue-text);
		font-weight: var(--rt-weight-semibold);
		text-decoration: none;
	}
	.watch-rail__all:hover {
		text-decoration: underline;
	}
</style>
