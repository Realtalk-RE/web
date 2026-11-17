<script>
	import { goto } from '$app/navigation';
	import MembershipPlans from '#lib/membership/MembershipPlans.svelte';
</script>

<svelte:head><title>RealTalk Plus · RealTalk</title></svelte:head>

<main class="membership">
	<MembershipPlans onclose={() => goto('/')} />
</main>

<style>
	.membership {
		display: flex;
		justify-content: center;
		padding: 2rem 1rem;
	}
</style>
