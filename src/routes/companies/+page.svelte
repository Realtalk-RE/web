<script>
	import FactRows from '#lib/FactRows.svelte';
	import MarkList from '#lib/MarkList.svelte';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import { LEGAL_UPDATED, companies, companyTerms } from '#lib/legal.js';
</script>

<Seo title="Our companies" description="Who owns RealTalk, and the companies you'll see here." />

<PageSheet
	title="Our companies"
	intro="David Greene owns RealTalk, its podcast network and the companies below. Using them is always your choice."
>
	<FactRows rows={companies} />
	<SectionHead title="What this means for you" />
	<MarkList items={companyTerms} />
	<p class="updated">Last updated {LEGAL_UPDATED}</p>
</PageSheet>

<style>
	.updated {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
</style>
