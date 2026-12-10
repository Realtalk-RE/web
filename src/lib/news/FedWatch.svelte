<script>
	import Button from '#lib/components/Button/Button.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import { FED_SCHEDULE_SOURCE, LAST_DECISION, countdown, nextDecision } from '#lib/news/fed.js';

	let now = $state(Date.now());

	$effect(() => {
		const timer = setInterval(() => (now = Date.now()), 60000);
		return () => clearInterval(timer);
	});

	const next = $derived(nextDecision(now));
	const left = $derived(next ? countdown(next.decisionAt, now) : null);
	const recapHref = LAST_DECISION.recapSlug ? `/news/${LAST_DECISION.recapSlug}` : '';
	const unit = (n, word) => `${word}${n === 1 ? '' : 's'}`;
</script>

<section class="fed" aria-label="Fed watch">
	<SectionHead title="Fed watch" href="/learn/the-fed" />
	<div class="fed__card" data-theme="dark">
		<div class="fed__verdict">
			<span class="fed__pill">The Fed · {LAST_DECISION.date}</span>
			<span class="fed__word">{LAST_DECISION.verdict}</span>
			<span class="fed__rate">{LAST_DECISION.rate}</span>
		</div>
		<div class="fed__story">
			<p class="fed__lead">{LAST_DECISION.lead}</p>
			<p class="fed__takeaway">{LAST_DECISION.takeaway}</p>
			<p class="fed__source">Source: {LAST_DECISION.source}</p>
		</div>
	</div>

	{#if next && left}
		<div class="fed__next">
			<p class="fed__next-label">Next Fed decision: {next.meeting}</p>
			<div class="fed__clock" role="timer" aria-live="off">
				<span><b>{left.days}</b> {unit(left.days, 'day')}</span>
				<span><b>{left.hours}</b> {unit(left.hours, 'hour')}</span>
				<span><b>{left.minutes}</b> {unit(left.minutes, 'minute')}</span>
			</div>
			<p class="fed__fine">
				Decision at 2:00 p.m. Eastern on the meeting’s last day.
				<a href={FED_SCHEDULE_SOURCE} target="_blank" rel="noopener noreferrer">Fed calendar</a>
			</p>
		</div>
	{/if}

	<div class="fed__actions">
		{#if recapHref}
			<Button variant="primary" size="compact" href={recapHref}>Read the recap</Button>
		{/if}
		<Button variant="link" size="compact" href="/learn/the-fed">How the Fed moves your rates</Button
		>
	</div>
</section>

<style>
	.fed {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		font-family: var(--rt-font-family);
		color: var(--rt-ink);
	}
	.fed__card {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
		gap: var(--rt-space-5);
		padding: var(--rt-space-5);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		background: var(--rt-paper);
		color: var(--rt-ink);
	}
	.fed__verdict,
	.fed__story {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-2);
	}
	.fed__pill {
		padding: var(--rt-space-1) var(--rt-space-3);
		border: 1px solid var(--rt-ink);
		border-radius: var(--rt-radius-pill);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-title-weight);
		text-transform: uppercase;
	}
	.fed__word {
		font-size: var(--rt-display-size);
		line-height: var(--rt-display-line);
		letter-spacing: var(--rt-display-tracking);
		font-weight: var(--rt-display-weight);
	}
	.fed__rate,
	.fed__lead {
		margin: 0;
		color: var(--rt-gold-2);
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.fed__takeaway {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.fed__source,
	.fed__fine,
	.fed__next-label {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.fed__next {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	.fed__next-label {
		color: var(--rt-ink);
		font-weight: var(--rt-title-weight);
	}
	.fed__clock {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-4);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	.fed__clock b {
		font-size: var(--rt-title-size);
		font-weight: var(--rt-title-weight);
		color: var(--rt-blue-text);
	}
	.fed__fine a {
		color: var(--rt-blue-text);
	}
	.fed__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-3);
	}
</style>
