<script>
	import Seo from '#lib/Seo.svelte';
	import MembershipPlans from '#lib/membership/MembershipPlans.svelte';
</script>

<Seo
	title="RealTalk Plus"
	description="Save deals, see every line behind your numbers and get more from the RealTalk community."
/>

<main class="membership">
	<MembershipPlans />
</main>

<style>
	.membership {
		display: flex;
		justify-content: center;
		padding: var(--rt-space-6) var(--rt-frame-inset) var(--rt-space-7);
	}
</style>
