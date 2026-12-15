<script>
	import { page } from '$app/state';
	import DealScreen from '#lib/vault/DealScreen.svelte';
</script>

{#key page.params.id}
	<DealScreen id={page.params.id} />
{/key}
