<script>
	import { tick } from 'svelte';
	import { useClerkContext } from 'svelte-clerk';
	import PageSheet from '#lib/PageSheet.svelte';
	import Seo from '#lib/Seo.svelte';
	import AdCard from '#lib/components/AdCard/AdCard.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import ChoiceList from '#lib/components/ChoiceList/ChoiceList.svelte';
	import EmptyState from '#lib/components/EmptyState/EmptyState.svelte';
	import Input from '#lib/components/Input/Input.svelte';
	import SectionHead from '#lib/components/SectionHead/SectionHead.svelte';
	import SegmentedControl from '#lib/components/SegmentedControl/SegmentedControl.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import SkeletonGroup from '#lib/components/Skeleton/SkeletonGroup.svelte';
	import StatStrip from '#lib/components/StatStrip/StatStrip.svelte';
	import TrendChart from '#lib/components/TrendChart/TrendChart.svelte';
	import { signInHref } from '#lib/auth';
	import {
		BLANK_AD,
		LIMITS,
		PICTURES,
		PLACEMENTS,
		WINDOWS,
		altFor,
		clickRate,
		createHouseAd,
		dailyChart,
		editHouseAd,
		getHouseReport,
		placementNames,
		setHouseAdStatus,
		statLine,
		totals
	} from '#lib/ads/house.js';

	const ctx = useClerkContext();

	const VIEWS_TONE = 'var(--rt-blue)';
	const CLICKS_TONE = 'var(--rt-up)';
	const LOADING_ADS = 2;
	const UNAUTHORIZED = 401;
	const FORBIDDEN = 403;

	let status = $state('checking');
	let ads = $state([]);
	let days = $state([]);
	let period = $state('30');
	let draft = $state(null);
	let editingId = $state('');
	let saving = $state(false);
	let formError = $state('');
	let listError = $state('');
	let notice = $state('');
	let busyId = $state('');
	let composer = $state();
	let latestLoad = 0;

	const loading = $derived(status === 'checking');
	const sum = $derived(totals(days));
	const chart = $derived(dailyChart(days));
	const periodLabel = $derived(WINDOWS.find((option) => option.id === period).label);
	const stats = $derived([
		{ label: 'Views', value: sum.views.toLocaleString('en-US') },
		{ label: 'Clicks', value: sum.clicks.toLocaleString('en-US') },
		{ label: 'Click rate', value: clickRate(sum) }
	]);

	$effect(() => {
		if (!ctx.isLoaded) return;
		if (ctx.auth.userId) load(period);
		else status = 'signed-out';
	});

	async function load(windowDays) {
		const mine = ++latestLoad;
		listError = '';
		try {
			const report = await getHouseReport(windowDays);
			if (mine !== latestLoad) return;
			ads = report.ads;
			days = report.days;
			status = 'ready';
		} catch (err) {
			if (mine !== latestLoad) return;
			if (err.status === UNAUTHORIZED) status = 'signed-out';
			else if (err.status === FORBIDDEN) status = 'denied';
			else status = 'error';
		}
	}

	function changePeriod(id) {
		period = id;
		status = 'checking';
	}

	function retry() {
		status = 'checking';
		load(period);
	}

	async function compose(ad) {
		editingId = ad?.id ?? '';
		const source = ad ?? BLANK_AD;
		draft = {
			...Object.fromEntries(Object.keys(BLANK_AD).map((key) => [key, source[key]])),
			placements: [...source.placements]
		};
		formError = '';
		notice = '';
		await tick();
		composer.scrollIntoView({ block: 'start' });
		composer.querySelector('input').focus({ preventScroll: true });
	}

	function togglePlacement(id) {
		draft.placements = draft.placements.includes(id)
			? draft.placements.filter((place) => place !== id)
			: [...draft.placements, id];
	}

	async function save(event) {
		event.preventDefault();
		if (saving) return;
		saving = true;
		formError = '';
		try {
			if (editingId) await editHouseAd(editingId, draft);
			else await createHouseAd(draft);
			notice = editingId ? 'Changes saved.' : 'Ad saved as paused. Press Resume to run it.';
			draft = null;
			await load(period);
		} catch (err) {
			formError = err.message;
		} finally {
			saving = false;
		}
	}

	async function toggle(ad) {
		busyId = ad.id;
		listError = '';
		notice = '';
		const next = ad.status === 'active' ? 'paused' : 'active';
		try {
			await setHouseAdStatus(ad.id, next);
			ads = ads.map((other) => (other.id === ad.id ? { ...other, status: next } : other));
			await load(period);
		} catch (err) {
			listError = err.message;
		} finally {
			busyId = '';
		}
	}
</script>

<Seo title="Our ads" noindex />

{#snippet newAd()}
	<Button variant="primary" size="compact" disabled={loading || saving} onclick={() => compose()}>
		New ad
	</Button>
{/snippet}

<PageSheet
	title="Our ads"
	intro="Ads RealTalk runs for its own products. A view counts after half the ad is on screen for one second."
>
	{#if status === 'signed-out'}
		<EmptyState icon="lock" title="Sign in to see this page" note="Use your editor account.">
			{#snippet action()}
				<Button variant="outline" size="compact" href={signInHref()}>Sign in</Button>
			{/snippet}
		</EmptyState>
	{:else if status === 'denied'}
		<EmptyState
			icon="lock"
			title="This account isn’t an editor"
			note="Only RealTalk editors can run ads here."
		/>
	{:else if status === 'error'}
		<EmptyState icon="info" title="Your ads didn’t load" note="Try again in a moment.">
			{#snippet action()}
				<Button variant="outline" size="compact" onclick={retry}>Try again</Button>
			{/snippet}
		</EmptyState>
	{:else}
		<section class="house" aria-label="Results">
			<div class="house__period">
				<SegmentedControl
					fit
					label="Period"
					size="small"
					options={WINDOWS}
					active={period}
					onchange={changePeriod}
				/>
			</div>
			<StatStrip {stats} {loading} />
			{#if loading}
				<TrendChart title="Per day" loading />
			{:else}
				<TrendChart
					title="Per day"
					points={chart.views}
					versus={{ points: chart.clicks, tone: CLICKS_TONE }}
					tone={VIEWS_TONE}
					min={0}
					max={chart.max}
					xTicks={chart.xTicks}
					tips={chart.tips}
					legend={[
						{ label: 'Views', tone: VIEWS_TONE },
						{ label: 'Clicks', tone: CLICKS_TONE }
					]}
					label="Views and clicks per day, last {periodLabel}"
				/>
			{/if}
		</section>

		{#if draft}
			<section
				class="house house--ruled house--composer"
				aria-label={editingId ? 'Edit ad' : 'New ad'}
				bind:this={composer}
			>
				<SectionHead title={editingId ? 'Edit ad' : 'New ad'} />
				<div class="house__compose">
					<form class="house__form" onsubmit={save}>
						<Input
							label="Advertiser ({draft.sponsor.length}/{LIMITS.sponsor})"
							bind:value={draft.sponsor}
						/>
						<Input
							label="Headline ({draft.headline.length}/{LIMITS.headline})"
							bind:value={draft.headline}
						/>
						<Input
							kind="multiline"
							label="Text ({draft.body.length}/{LIMITS.body})"
							bind:value={draft.body}
						/>
						<Input label="Button ({draft.cta.length}/{LIMITS.cta})" bind:value={draft.cta} />
						<Input label="Link (https only)" inputmode="url" bind:value={draft.url} />
						<div class="house__field">
							<h3 class="house__label">Picture</h3>
							<ChoiceList
								label="Picture"
								options={PICTURES}
								selected={[draft.image]}
								onpick={(id) => (draft.image = id)}
							/>
						</div>
						<div class="house__field">
							<h3 class="house__label">Where it shows</h3>
							<ChoiceList
								multiple
								label="Where it shows"
								options={PLACEMENTS}
								selected={draft.placements}
								onpick={togglePlacement}
							/>
						</div>
						{#if formError}<p class="house__error" role="alert">{formError}</p>{/if}
						<div class="house__actions">
							<Button variant="primary" type="submit" disabled={saving}>
								{saving ? 'Saving…' : 'Save ad'}
							</Button>
							<Button variant="outline" disabled={saving} onclick={() => (draft = null)}>
								Cancel
							</Button>
						</div>
					</form>
					<div class="house__preview" role="group" aria-label="Preview">
						<AdCard
							image={draft.image}
							imageAlt={altFor(draft.image)}
							sponsor={draft.sponsor || 'Advertiser'}
							title={draft.headline || 'Your headline'}
							body={draft.body || 'One line about what you offer.'}
							actionLabel={draft.cta || 'Learn more'}
						/>
					</div>
				</div>
			</section>
		{/if}

		<section class="house house--ruled" aria-label="Your ads">
			<SectionHead title="Your ads" action={newAd} />
			{#if notice}<p class="house__note" role="status">{notice}</p>{/if}
			{#if listError}<p class="house__error" role="alert">{listError}</p>{/if}
			{#if loading}
				<SkeletonGroup label="Loading your ads">
					<ul class="house__list">
						{#each { length: LOADING_ADS }, i (i)}
							<li class="house__ad">
								<div class="house__picture"><Skeleton kind="block" /></div>
								<div class="house__words">
									<span class="house__title"><Skeleton width="80%" /></span>
									<span class="house__note"><Skeleton width="90%" /></span>
									<span class="house__note"><Skeleton width="70%" /></span>
								</div>
								<div class="house__buttons">
									<Button variant="outline" size="compact" disabled>Edit</Button>
									<Button variant="outline" size="compact" disabled>Pause</Button>
								</div>
							</li>
						{/each}
					</ul>
				</SkeletonGroup>
			{:else if ads.length}
				<ul class="house__list">
					{#each ads as ad (ad.id)}
						<li class="house__ad">
							<img class="house__picture" src={ad.image} alt={altFor(ad.image)} />
							<div class="house__words">
								<span class="house__title">{ad.headline}</span>
								<span class="house__note">
									{ad.status === 'active' ? 'Live' : 'Paused'} · {placementNames(ad.placements)}
								</span>
								<span class="house__note">{statLine(ad)}</span>
							</div>
							<div class="house__buttons">
								<Button
									variant="outline"
									size="compact"
									disabled={saving}
									onclick={() => compose(ad)}
								>
									Edit
								</Button>
								<Button
									variant="outline"
									size="compact"
									disabled={busyId === ad.id}
									onclick={() => toggle(ad)}
								>
									{ad.status === 'active' ? 'Pause' : 'Resume'}
								</Button>
							</div>
						</li>
					{/each}
				</ul>
			{:else}
				<EmptyState icon="info" title="No ads yet" note="Press New ad to write your first one." />
			{/if}
		</section>

		<div class="house__links">
			<Button variant="link" size="small" href="/review/ads">Review paid ads</Button>
			<Button variant="link" size="small" href="/admin">Site map</Button>
		</div>
	{/if}
</PageSheet>

<style>
	.house {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.house--ruled {
		padding-top: var(--rt-space-5);
		border-top: 1px solid var(--rt-line);
	}
	.house--composer {
		scroll-margin-top: 5rem;
	}
	.house__period {
		display: flex;
	}
	.house__compose {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
		gap: var(--rt-space-6);
		height: fit-content;
	}
	.house__form,
	.house__field {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-4);
	}
	.house__field {
		gap: var(--rt-space-2);
	}
	.house__label {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: var(--rt-weight-semibold);
	}
	.house__actions,
	.house__buttons,
	.house__links {
		display: flex;
		gap: var(--rt-space-2);
	}
	.house__links {
		margin-left: calc(-1 * var(--rt-space-2));
	}
	.house__note,
	.house__error {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.house__error {
		color: var(--rt-error);
	}
	.house__list {
		display: flex;
		flex-direction: column;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.house__ad {
		display: grid;
		grid-template-columns: 7rem minmax(0, 1fr);
		align-items: center;
		gap: var(--rt-space-3) var(--rt-space-4);
		padding: var(--rt-space-4) 0;
		border-bottom: 1px solid var(--rt-line);
	}
	.house__ad:last-child {
		border-bottom: 0;
	}
	.house__picture {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 9;
		object-fit: cover;
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
	}
	.house__words {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-1);
		min-width: 0;
	}
	.house__title {
		overflow: hidden;
		font-weight: var(--rt-weight-semibold);
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.house__buttons {
		grid-column: 1 / -1;
	}

	@media (min-width: 768px) {
		.house__ad {
			grid-template-columns: 10rem minmax(0, 1fr) auto;
		}
		.house__buttons {
			grid-column: auto;
		}
	}
</style>
