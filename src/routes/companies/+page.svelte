<script>
	import MarkList from '#lib/MarkList.svelte';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import MediaPanel from '#lib/podcasts/MediaPanel.svelte';
	import { LEGAL_UPDATED, companyTerms } from '#lib/legal.js';
</script>

<Seo title="Our companies" description="Who owns RealTalk, and the companies you'll see here." />

<PageSheet title="Our companies" intro="Real Talk Real Estate Preferred Partners">
	<MediaPanel tab="partners" headless />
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
