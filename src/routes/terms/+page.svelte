<script>
	import LegalDoc from '#lib/LegalDoc.svelte';
	import { LEGAL_UPDATED, termsSections } from '#lib/legal.js';
</script>

<LegalDoc
	title="Terms of service"
	intro="The rules for using RealTalk."
	updated={LEGAL_UPDATED}
	sections={termsSections}
/>
