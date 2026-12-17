<script>
	import { LENDING_NOTICE, OWNERSHIP_ADVISORY } from '#lib/companies.js';
</script>

<p class="disclosure">
	{OWNERSHIP_ADVISORY}
	<a href="/companies">Our companies</a>
	<span class="disclosure__notice">{LENDING_NOTICE}</span>
</p>

<style>
	.disclosure {
		margin: 0;
		padding: 0 var(--rt-frame-inset) var(--rt-space-5);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		letter-spacing: var(--rt-meta-tracking);
		color: var(--rt-ink-2);
	}
	.disclosure a {
		color: var(--rt-blue-text);
	}
	.disclosure__notice {
		display: block;
	}
</style>
