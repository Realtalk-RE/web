<script>
	import { page } from '$app/state';
	import { feedbackHref } from '#lib/beta.js';

	// A thin bar under the header for the beta: everything is free while we test, and feedback is
	// one tap away.
</script>

<div class="beta" role="note">
	<span class="beta__tag">Beta</span>
	<span class="beta__text">Every feature is free while we test.</span>
	<a class="beta__link" href="/beta">About the beta</a>
	<a class="beta__link" href={feedbackHref(page.url.pathname)}>Send feedback</a>
</div>

<style>
	.beta {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 0.375rem 0.75rem;
		padding: 0.375rem 1rem;
		background: var(--rt-wash);
		border-bottom: 1px solid var(--rt-line);
		font-family: var(--rt-font-family);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
		text-align: center;
	}
	.beta__tag {
		padding: 0 0.5rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-blue);
		color: var(--rt-paper);
		font-weight: var(--rt-title-weight);
	}
	.beta__link {
		color: var(--rt-blue-text);
		font-weight: var(--rt-title-weight);
	}
</style>
