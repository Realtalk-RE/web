<script>
	import LegalDoc from '#lib/LegalDoc.svelte';
	import { LEGAL_UPDATED, companiesSections } from '#lib/legal.js';
</script>

<LegalDoc
	title="Our companies"
	intro="Who owns RealTalk, and the companies you'll see here."
	updated={LEGAL_UPDATED}
	sections={companiesSections}
/>
