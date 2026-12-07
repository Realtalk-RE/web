<script>
	import LegalDoc from '#lib/LegalDoc.svelte';
	import { LEGAL_UPDATED, promiseSections } from '#lib/legal.js';
</script>

<LegalDoc
	title="Our promise"
	intro="No pitches, no spam, no selling you out. Here's how we keep RealTalk safe."
	updated={LEGAL_UPDATED}
	sections={promiseSections}
/>
