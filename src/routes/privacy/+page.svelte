<script>
	import LegalDoc from '#lib/LegalDoc.svelte';
	import { LEGAL_UPDATED, privacySections } from '#lib/legal.js';
</script>

<LegalDoc
	title="Privacy policy"
	intro="What RealTalk collects, why, and what we never do with it."
	updated={LEGAL_UPDATED}
	sections={privacySections}
/>
