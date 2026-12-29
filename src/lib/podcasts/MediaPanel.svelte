<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import Book from '#lib/components/Book/Book.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import GuideGrid from '#lib/GuideGrid.svelte';
	import Seo from '#lib/Seo.svelte';
	import MarkList from '#lib/MarkList.svelte';
	import { LEGAL_UPDATED, companyTerms } from '#lib/legal.js';
	import { BOOKS, PARTNERS, SOCIALS } from './media.js';

	let { tab } = $props();

	const HEADS = {
		books: { title: 'Books', note: 'David Greene’s books, with a free summary of each.' },
		freebies: { title: 'Freebies', note: 'Free PDFs from David Greene’s books and shows.' },
		social: { title: 'Social media', note: 'Follow David between episodes.' },
		partners: { title: 'Partners', note: 'Real Talk Real Estate Preferred Partners' }
	};

	const head = $derived(HEADS[tab]);
</script>

<Seo title={head.title} description={head.note} />

<section class="media">
	<div>
		<SectionHead title={head.title} level={1} size="display" />
		<p class="media__note">{head.note}</p>
	</div>

	{#if tab === 'freebies'}
		<GuideGrid />
	{:else if tab === 'partners'}
		<ul class="media__rows">
			{#each PARTNERS as partner (partner.id)}
				<li class="media__row">
					<span class="media__mark">
						<img src={partner.logo} alt="" />
					</span>
					<div class="media__words">
						<h2>{partner.name}</h2>
						<p>{partner.text}</p>
						{#if partner.more}<p>{partner.more}</p>{/if}
						{#if partner.fine}<p class="media__fine">{partner.fine}</p>{/if}
					</div>
					<div class="media__go">
						<Button
							variant="outline"
							size="compact"
							href={partner.href}
							target="_blank"
							rel="noopener">{partner.label}</Button
						>
					</div>
				</li>
			{/each}
		</ul>
		<SectionHead title="What this means for you" />
		<MarkList items={companyTerms} />
		<p class="media__updated">Last updated {LEGAL_UPDATED}</p>
	{:else}
		<ul class="media__grid">
			{#if tab === 'books'}
				{#each BOOKS as book (book.id)}
					<li>
						<Card padding="var(--rt-space-4)">
							<div class="media__card">
								<div class="media__book">
									{#if book.cover}
										<img src={book.cover} alt="" />
									{:else}
										<Book title={book.name} author="David Greene" />
									{/if}
								</div>
								<h2>{book.name}</h2>
								<p>{book.note}</p>
								<div class="media__actions">
									<Button variant="outline" size="compact" href={book.href}>Read the summary</Button
									>
									{#if book.buy}
										<Button size="compact" href={book.buy.href} target="_blank" rel="noopener"
											>{book.buy.label}</Button
										>
									{/if}
								</div>
							</div>
						</Card>
					</li>
				{/each}
			{:else if tab === 'social'}
				{#each SOCIALS as social (social.id)}
					<li>
						<Card padding="var(--rt-space-4)">
							<div class="media__card">
								<span class="media__icon"><Icon name={social.icon} size={22} /></span>
								<h2>{social.name}</h2>
								<p>{social.handle}</p>
								<div class="media__actions">
									<Button
										variant="outline"
										size="compact"
										href={social.href}
										target="_blank"
										rel="noopener"
										aria-label="Follow David on {social.name}">Follow</Button
									>
								</div>
							</div>
						</Card>
					</li>
				{/each}
			{/if}
		</ul>
	{/if}
</section>

<style>
	.media {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-5);
	}
	@media (min-width: 768px) {
		.media {
			margin-inline: calc(var(--rt-space-4) - var(--rt-gutter));
		}
	}
	.media__note,
	.media__card p,
	.media__words p {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink-2);
	}
	.media__updated {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.media__note {
		margin-top: var(--rt-space-1);
	}
	.media__grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
		gap: var(--rt-space-4);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.media__card {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--rt-space-2);
		height: 100%;
		color: var(--rt-ink);
	}
	.media__card h2,
	.media__words h2 {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
	}
	.media__words .media__fine {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.media__book {
		display: flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		width: 100%;
		height: 17rem;
		padding: var(--rt-space-4) 0 var(--rt-space-6);
	}
	.media__book img {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	.media__icon {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 3rem;
		height: 3rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-blue-text);
	}
	.media__rows {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.media__row {
		display: grid;
		grid-template-columns: 6rem minmax(0, 1fr);
		gap: var(--rt-space-2) var(--rt-space-4);
		align-items: center;
		padding-block: var(--rt-space-5);
		border-top: 1px solid var(--rt-line);
	}
	.media__mark {
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.media__mark img {
		width: 100%;
		height: 4rem;
		border-radius: var(--rt-space-2);
		object-fit: contain;
	}
	.media__words {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
	}
	.media__go {
		grid-column: 2;
		justify-self: start;
	}
	@media (min-width: 768px) {
		.media__row {
			grid-template-columns: 8rem minmax(0, 1fr) auto;
			column-gap: var(--rt-space-6);
		}
		.media__go {
			grid-column: 3;
		}
	}
	.media__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
		margin-top: auto;
		padding-top: var(--rt-space-2);
	}
</style>
