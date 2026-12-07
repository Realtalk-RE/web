<script>
	import Seo from '#lib/Seo.svelte';
	import { goto } from '$app/navigation';
	import MembershipPlans from '#lib/membership/MembershipPlans.svelte';
</script>

<Seo
	title="RealTalk Plus"
	description="Save deals, see every line behind your numbers and get more from the RealTalk community."
/>

<main class="membership">
	<MembershipPlans onclose={() => goto('/')} />
</main>

<style>
	.membership {
		display: flex;
		justify-content: center;
		padding: var(--rt-space-6) var(--rt-space-4);
	}
</style>
