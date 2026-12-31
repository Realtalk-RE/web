<script>
	import Skeleton from '../Skeleton/Skeleton.svelte';
	import Avatar from '../Avatar/Avatar.svelte';
	import Tag from '../Tag/Tag.svelte';
	import Icon from '../Icon/Icon.svelte';
	import { splitMentions } from './mentions.js';
	import Badge from '../Badge/Badge.svelte';

	let {
		handle = '',
		handleHref = undefined,
		verified = false,
		proLabel = '',
		time = '',
		edited = false,
		sentiment = '',
		sentimentLabel = '',
		body = '',
		mentionHref = (name) => `/profile/${name}`,
		href = undefined,
		likes = 0,
		comments = 0,
		reposts = 0,
		shares = undefined,
		views = undefined,
		liked = false,
		reposted = false,
		saved = false,
		mine = false,
		avatarSrc = '',
		threadTop = false,
		threadBottom = false,
		divider = true,
		loading = false,
		focal = false,
		stamp = '',
		context = undefined,
		onopen,
		onlike,
		onreply,
		onrepost,
		onshare,
		onsave,
		onai,
		aiLabel = 'Ask RealTalk AI',
		onview,
		onedit,
		ondelete,
		embed
	} = $props();

	const parts = $derived(splitMentions(body));
	const tagsSomeone = $derived(parts.some((part) => part.handle));

	const VIEW_VISIBLE_RATIO = 0.5;

	function reportView(node) {
		if (!onview || typeof IntersectionObserver === 'undefined') return {};
		const observer = new IntersectionObserver(
			(entries) => {
				if (!entries.some((entry) => entry.isIntersecting)) return;
				observer.disconnect();
				onview();
			},
			{ threshold: VIEW_VISIBLE_RATIO }
		);
		observer.observe(node);
		return { destroy: () => observer.disconnect() };
	}

	const INTERACTIVE = 'a, button, input, select, textarea, label, summary, [role="slider"]';
	const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

	function openOnClick(node) {
		const onclick = (event) => {
			if (!onopen || event.defaultPrevented || event.button !== 0) return;
			if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
			const control = event.target.closest(INTERACTIVE);
			if (control && !control.classList.contains('rt-post-card__body--link')) return;
			if (window.getSelection()?.toString()) return;
			event.preventDefault();
			onopen();
		};
		node.addEventListener('click', onclick);
		return { destroy: () => node.removeEventListener('click', onclick) };
	}

	const SPARKS = 8;
	const BURST_MS = 600;
	const JITTER_DEG = 14;

	let sparks = $state([]);
	let whamKey = $state(0);
	let replyKey = $state(0);
	let repostKey = $state(0);
	let shareKey = $state(0);
	let menuOpen = $state(false);
	let moreButton = $state();
	let burstTimer;

	function reducedMotion() {
		return (
			typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches
		);
	}

	function handleLike(event) {
		if (!onlike) return;
		const willLike = !liked;
		onlike(event);
		if (!willLike || reducedMotion()) return;
		whamKey += 1;
		sparks = Array.from({ length: SPARKS }, (_, i) => ({
			id: `${whamKey}-${i}`,
			angle: (360 / SPARKS) * i + (Math.random() * 2 - 1) * JITTER_DEG,
			distance: i % 2 ? 12 : 16,
			tone: i % 3
		}));
		clearTimeout(burstTimer);
		burstTimer = setTimeout(() => (sparks = []), BURST_MS + 200);
	}

	function handleReply(event) {
		if (!onreply) return;
		replyKey += 1;
		onreply(event);
	}

	function handleRepost(event) {
		if (!onrepost) return;
		if (!reposted) repostKey += 1;
		onrepost(event);
	}

	function handleShare(event) {
		if (!onshare) return;
		shareKey += 1;
		onshare(event);
	}

	function closeMenu(event) {
		if (!event.currentTarget.contains(event.relatedTarget)) menuOpen = false;
	}

	function pick(action) {
		menuOpen = false;
		moreButton?.focus();
		action?.();
	}
</script>

{#snippet count(value)}
	{#if loading}<Skeleton width="1rem" />{:else if value}{compact.format(value)}{/if}
{/snippet}

<article
	class="rt-post-card"
	class:rt-post-card--divider={divider}
	class:rt-post-card--focal={focal}
	class:rt-post-card--opens={onopen}
	use:reportView
	use:openOnClick
>
	<div class="rt-post-card__rail">
		<span class="rt-post-card__thread" class:rt-post-card__thread--on={threadTop}></span>
		{#if loading}
			<Skeleton kind="circle" />
		{:else}
			<Avatar src={avatarSrc} seed={handle} alt="" size={40} />
		{/if}
		{#if threadBottom}<span class="rt-post-card__thread rt-post-card__thread--down"></span>{/if}
	</div>

	<div class="rt-post-card__main">
		<div class="rt-post-card__top">
			{#if context && !loading}
				<p class="rt-post-card__context">
					{#if context.icon}<Icon name={context.icon} size={16} />{/if}
					{#if context.text}<span>{context.text}</span>{/if}
					{#if context.href}<a href={context.href}>{context.label}</a>{:else}<span>{context.label}</span>{/if}
				</p>
			{/if}
			<header class="rt-post-card__header">
				{#if loading}
					<span class="rt-post-card__handle"><Skeleton width="7rem" /></span>
				{:else if handleHref}
					<a class="rt-post-card__handle rt-post-card__handle--link" href={handleHref}>{handle}</a>
				{:else}
					<span class="rt-post-card__handle">{handle}</span>
				{/if}
				{#if verified}<Badge kind="verified-owner" />{/if}
				{#if proLabel}<Badge kind="agent" label={proLabel} />{/if}
				{#if loading}
					<span class="rt-post-card__time"><Skeleton width="3rem" /></span>
				{:else if !focal && time}
					<span class="rt-post-card__time">· {time}{edited ? ' · Edited' : ''}</span>
				{/if}
				{#if sentiment || mine}
					<span class="rt-post-card__end">
						{#if sentiment}<Tag kind="sentiment" direction={sentiment} label={sentimentLabel} />{/if}
						{#if mine}
							<span class="rt-post-card__more" onfocusout={closeMenu}>
								<button
									type="button"
									class="rt-post-card__more-button"
									bind:this={moreButton}
									aria-label="More"
									aria-haspopup="menu"
									aria-expanded={menuOpen}
									onclick={() => (menuOpen = !menuOpen)}
								>
									<Icon name="more" size={20} />
								</button>
								{#if menuOpen}
									<span class="rt-post-card__menu" role="menu">
										{#if onedit}
											<button type="button" role="menuitem" onclick={() => pick(onedit)}>
												<Icon name="sheet" size={18} />Edit
											</button>
										{/if}
										<button type="button" role="menuitem" onclick={() => pick(ondelete)}>
											<Icon name="trash" size={18} />Delete
										</button>
									</span>
								{/if}
							</span>
						{/if}
					</span>
				{/if}
			</header>
		</div>

		{#if loading}
			<p class="rt-post-card__body"><Skeleton lines={3} /></p>
		{:else if tagsSomeone}
			<p class="rt-post-card__body">{#each parts as part (part.at)}{#if part.handle}<a class="rt-post-card__mention" href={mentionHref(part.handle)}>{part.text}</a>{:else if href}<a class="rt-post-card__body--link rt-post-card__body--part" {href}>{part.text}</a>{:else}{part.text}{/if}{/each}</p>
		{:else if body && href}
			<a class="rt-post-card__body rt-post-card__body--link" {href}>{body}</a>
		{:else if body}
			<p class="rt-post-card__body">{body}</p>
		{/if}

		{#if embed}<div class="rt-post-card__embed">{@render embed()}</div>{/if}

		{#if focal}
			<p class="rt-post-card__stamp">
				{#if loading}
					<Skeleton width="12rem" />
				{:else}
					{stamp}{edited ? ' · Edited' : ''}{#if views}{' · '}<b>{compact.format(views)}</b>
						{views === 1 ? 'View' : 'Views'}{/if}
				{/if}
			</p>
		{/if}

		<footer class="rt-post-card__actions">
			<div class="rt-post-card__counts">
			<button type="button" class="rt-post-card__reply" aria-label="Reply" onclick={handleReply}>
				{#key replyKey}
					<span class="rt-post-card__glyph" class:rt-post-card__glyph--pop={replyKey > 0}>
						<Icon name="reply" size={20} />
					</span>
				{/key}{@render count(comments)}
			</button>
			<button
				type="button"
				class="rt-post-card__repost"
				class:rt-post-card__action--on={reposted}
				aria-label={reposted ? 'Undo repost' : 'Repost'}
				aria-pressed={reposted}
				onclick={handleRepost}
			>
				{#key repostKey}
					<span class="rt-post-card__glyph" class:rt-post-card__glyph--spin={repostKey > 0}>
						<Icon name="repost" size={20} weight={reposted ? 'bold' : 'regular'} />
					</span>
				{/key}{@render count(reposts)}
			</button>
			<button
				type="button"
				class="rt-post-card__like"
				class:rt-post-card__action--on={liked}
				aria-label={liked ? 'Unlike' : 'Like'}
				aria-pressed={liked}
				onclick={handleLike}
			>
				<span class="rt-post-card__heart">
					{#key whamKey}
						<span
							class="rt-post-card__heart-icon"
							class:rt-post-card__heart-icon--wham={whamKey > 0}
						>
							<Icon name="heart" size={20} weight={liked ? 'fill' : 'regular'} />
						</span>
					{/key}
					{#if sparks.length}
						{#key whamKey}<span class="rt-post-card__ring"></span>{/key}
						{#each sparks as spark (spark.id)}
							<span
								class="rt-post-card__spark rt-post-card__spark--{spark.tone}"
								style:--angle="{spark.angle}deg"
								style:--distance="{spark.distance}px"
								style:animation-duration="{BURST_MS}ms"
							></span>
						{/each}
					{/if}
				</span>
				{@render count(likes)}
			</button>
			{#if views !== undefined && !focal}
				<span class="rt-post-card__views" role="img" aria-label="{views} views">
					<Icon name="eye" size={20} />{@render count(views)}
				</span>
			{/if}
			</div>
			{#if shares !== undefined || onsave || onai}
				<div class="rt-post-card__keep">
					{#if onai}
						<button type="button" class="rt-post-card__ai" aria-label={aiLabel} onclick={onai}>
							<span class="rt-post-card__glyph"><Icon name="sparkle" size={20} /></span>
						</button>
					{/if}
					{#if onsave}
						<button
							type="button"
							class="rt-post-card__save"
							class:rt-post-card__action--on={saved}
							aria-label={saved ? 'Remove from saved' : 'Save'}
							aria-pressed={saved}
							onclick={onsave}
						>
							<Icon name="bookmark" size={20} weight={saved ? 'fill' : 'regular'} />
						</button>
					{/if}
					{#if shares !== undefined}
						<button type="button" class="rt-post-card__share" aria-label="Share" onclick={handleShare}>
							{#key shareKey}
								<span class="rt-post-card__glyph" class:rt-post-card__glyph--lift={shareKey > 0}>
									<Icon name="forward" size={20} />
								</span>
							{/key}
						</button>
					{/if}
				</div>
			{/if}
		</footer>
	</div>
</article>

<style>
	.rt-post-card {
		--rt-post-like: #f91880;
		--rt-post-like-soft: #ff7eb6;
		display: flex;
		gap: var(--rt-space-3);
		padding-inline: var(--rt-container-inset, var(--rt-space-4));
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.rt-post-card--divider {
		border-bottom: 1px solid var(--rt-line);
	}
	.rt-post-card--opens {
		cursor: pointer;
	}
	@media (hover: hover) {
		.rt-post-card--opens {
			transition: background-color var(--rt-motion) var(--rt-motion-ease-out);
		}
		.rt-post-card--opens:hover {
			background: color-mix(in srgb, var(--rt-ink) 3%, transparent);
		}
	}

	.rt-post-card__rail {
		flex: none;
		width: 2.5rem;
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	.rt-post-card__thread {
		width: 2px;
		height: var(--rt-space-3);
	}
	.rt-post-card__thread--on,
	.rt-post-card__thread--down {
		background: var(--rt-line);
	}
	.rt-post-card__thread--down {
		flex: 1;
		height: auto;
		margin-top: var(--rt-space-1);
	}

	.rt-post-card__main {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		padding-block: var(--rt-space-3);
	}

	.rt-post-card__top {
		min-width: 0;
	}
	.rt-post-card__context {
		display: flex;
		align-items: center;
		gap: var(--rt-space-1);
		min-width: 0;
		margin: 0;
		overflow: hidden;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		font-weight: 600;
		white-space: nowrap;
		color: var(--rt-ink-2);
	}
	.rt-post-card__context :global(svg),
	.rt-post-card__context span {
		flex: none;
	}
	.rt-post-card__context > :last-child {
		flex: 0 1 auto;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.rt-post-card__context a {
		color: inherit;
		text-decoration: none;
	}
	@media (hover: hover) {
		.rt-post-card__context a:hover {
			text-decoration: underline;
		}
	}
	.rt-post-card__context a:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: calc(var(--rt-focus-offset) * -1);
	}

	.rt-post-card__header {
		display: flex;
		align-items: center;
		gap: var(--rt-space-1);
		min-width: 0;
	}
	.rt-post-card__handle {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-weight: 600;
	}
	.rt-post-card__handle--link {
		color: inherit;
		text-decoration: none;
	}
	@media (hover: hover) {
		.rt-post-card__handle--link:hover {
			text-decoration: underline;
		}
	}
	.rt-post-card__handle--link:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: 2px;
	}
	.rt-post-card__time {
		flex: none;
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		color: var(--rt-ink-2);
	}
	.rt-post-card__end {
		display: flex;
		align-items: center;
		flex: none;
		gap: 0.25rem;
		margin-left: auto;
	}

	.rt-post-card__more {
		position: relative;
	}
	.rt-post-card__more-button {
		display: grid;
		place-items: center;
		width: 2.25rem;
		height: 2.25rem;
		margin: -0.5rem -0.5rem -0.5rem 0;
		padding: 0;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: none;
		color: var(--rt-ink-2);
		cursor: pointer;
	}
	@media (hover: hover) {
		.rt-post-card__more-button:hover {
			background: var(--rt-wash);
		}
	}
	.rt-post-card__menu {
		position: absolute;
		top: calc(100% + 0.25rem);
		right: -0.5rem;
		z-index: calc(var(--rt-z-raised) + 1);
		display: flex;
		flex-direction: column;
		min-width: 9rem;
		padding: var(--rt-space-2);
		background: var(--rt-paper);
		border-radius: var(--rt-radius-squircle-24);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}
	.rt-post-card__menu button {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		height: 2.5rem;
		padding: 0 0.75rem;
		border: 0;
		border-radius: var(--rt-radius-pill);
		background: none;
		color: var(--rt-ink);
		font: inherit;
		text-align: left;
		cursor: pointer;
	}
	@media (hover: hover) {
		.rt-post-card__menu button:hover {
			background: var(--rt-wash);
		}
	}

	.rt-post-card__body {
		margin: 0;
		white-space: pre-line;
		overflow-wrap: anywhere;
	}
	.rt-post-card__body--link {
		display: block;
		color: inherit;
		text-decoration: none;
	}
	.rt-post-card__body--part {
		display: inline;
	}
	.rt-post-card__mention {
		color: var(--rt-blue-text);
		font-weight: 600;
		text-decoration: none;
	}
	@media (hover: hover) {
		.rt-post-card__mention:hover {
			text-decoration: underline;
		}
	}
	.rt-post-card__mention:focus-visible,
	.rt-post-card__body--link:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}

	.rt-post-card__embed {
		margin-top: var(--rt-space-3);
	}

	.rt-post-card__actions {
		display: flex;
		justify-content: space-between;
		gap: var(--rt-space-3);
		font-size: var(--rt-paragraph-small-size);
		line-height: var(--rt-paragraph-small-line);
		color: var(--rt-ink-2);
	}
	.rt-post-card__counts {
		display: flex;
		flex: 1;
		justify-content: space-between;
		min-width: 0;
		max-width: 16rem;
	}
	.rt-post-card__keep {
		display: flex;
		flex: none;
	}
	.rt-post-card__keep button {
		justify-content: flex-end;
	}
	.rt-post-card__actions button {
		display: flex;
		align-items: center;
		gap: 0.25rem;
		min-width: 2.75rem;
		height: 2.75rem;
		margin-bottom: calc(-1 * var(--rt-space-3));
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		font-variant-numeric: tabular-nums;
		cursor: pointer;
	}
	.rt-post-card__actions button:focus-visible,
	.rt-post-card__more-button:focus-visible,
	.rt-post-card__menu button:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-post-card__actions .rt-post-card__action--on {
		font-weight: 600;
	}
	.rt-post-card__like {
		--rt-action-tone: var(--rt-post-like);
	}
	.rt-post-card__ai,
	.rt-post-card__reply {
		--rt-action-tone: var(--rt-blue-text);
	}
	.rt-post-card__repost {
		--rt-action-tone: var(--rt-up);
	}
	.rt-post-card__save,
	.rt-post-card__share {
		--rt-action-tone: var(--rt-ink);
	}
	.rt-post-card__actions button {
		transition: color var(--rt-motion, var(--rt-motion)) var(--rt-motion-ease-out, ease);
	}
	.rt-post-card__actions button:hover,
	.rt-post-card__actions .rt-post-card__ai,
	.rt-post-card__actions .rt-post-card__action--on {
		color: var(--rt-action-tone);
	}
	.rt-post-card__views {
		display: flex;
		align-items: center;
		gap: 0.25rem;
		height: 2.75rem;
		margin-bottom: calc(-1 * var(--rt-space-3));
		font-variant-numeric: tabular-nums;
	}

	.rt-post-card--focal {
		display: grid;
		grid-template-columns: 2.5rem minmax(0, 1fr);
		row-gap: 0;
	}
	.rt-post-card--focal .rt-post-card__main {
		display: contents;
	}
	.rt-post-card--focal .rt-post-card__top {
		padding-top: var(--rt-space-3);
	}
	.rt-post-card--focal .rt-post-card__body,
	.rt-post-card--focal .rt-post-card__embed,
	.rt-post-card--focal .rt-post-card__stamp,
	.rt-post-card--focal .rt-post-card__actions {
		grid-column: 1 / -1;
	}
	.rt-post-card--focal .rt-post-card__body {
		margin-top: var(--rt-space-3);
	}
	.rt-post-card--focal .rt-post-card__actions {
		padding-bottom: var(--rt-space-3);
	}
	.rt-post-card__stamp {
		margin: var(--rt-space-3) 0 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-post-card__stamp b {
		font-weight: 600;
		color: var(--rt-ink);
	}

	.rt-post-card__glyph {
		display: grid;
		place-items: center;
	}
	.rt-post-card__heart {
		position: relative;
		display: grid;
		place-items: center;
		width: 1.25rem;
		height: 1.25rem;
	}
	.rt-post-card__heart-icon {
		display: grid;
		place-items: center;
	}
	.rt-post-card__ring,
	.rt-post-card__spark {
		position: absolute;
		inset: 0;
		margin: auto;
		pointer-events: none;
		user-select: none;
	}
	.rt-post-card__ring {
		width: 1.25rem;
		height: 1.25rem;
		border: 2px solid var(--rt-post-like);
		border-radius: var(--rt-radius-pill);
		opacity: 0;
	}
	.rt-post-card__spark {
		width: 0.3125rem;
		height: 0.3125rem;
		border-radius: var(--rt-radius-pill);
		opacity: 0;
	}
	.rt-post-card__spark--0 {
		background: var(--rt-post-like);
	}
	.rt-post-card__spark--1 {
		background: var(--rt-post-like-soft);
	}
	.rt-post-card__spark--2 {
		background: var(--rt-post-like);
	}

	@media (prefers-reduced-motion: no-preference) {
		.rt-post-card__heart-icon--wham {
			animation: rt-post-card-wham var(--rt-motion-slow)
				linear(0, 0.42 9%, 1.16 22%, 1.28 30%, 1.08 44%, 0.96 58%, 1.02 74%, 1) both;
		}
		.rt-post-card__glyph--pop {
			animation: rt-post-card-pop var(--rt-motion-slow) var(--rt-motion-ease-out, ease-out) both;
		}
		.rt-post-card__glyph--spin {
			animation: rt-post-card-spin var(--rt-motion-slow) var(--rt-motion-ease) both;
		}
		.rt-post-card__glyph--lift {
			animation: rt-post-card-lift var(--rt-motion-slow) var(--rt-motion-ease-out, ease-out) both;
		}
		.rt-post-card__actions button:active .rt-post-card__glyph,
		.rt-post-card__actions button:active .rt-post-card__heart {
			transform: scale(0.85);
		}
		.rt-post-card__ring {
			animation: rt-post-card-ring var(--rt-motion-slow) var(--rt-motion-ease) forwards;
		}
		.rt-post-card__spark {
			animation-name: rt-post-card-spark;
			animation-timing-function: var(--rt-motion-ease);
			animation-fill-mode: forwards;
		}
	}

	@keyframes rt-post-card-wham {
		from {
			transform: scale(0.4);
		}
		to {
			transform: scale(1);
		}
	}
	@keyframes rt-post-card-pop {
		0% {
			transform: scale(0.7) rotate(-12deg);
		}
		60% {
			transform: scale(1.2) rotate(6deg);
		}
		100% {
			transform: scale(1) rotate(0);
		}
	}
	@keyframes rt-post-card-spin {
		from {
			transform: rotate(-360deg) scale(0.8);
		}
		to {
			transform: rotate(0) scale(1);
		}
	}
	@keyframes rt-post-card-lift {
		0% {
			transform: translateY(0);
		}
		35% {
			transform: translateY(-5px);
		}
		100% {
			transform: translateY(0);
		}
	}
	@keyframes rt-post-card-ring {
		from {
			opacity: 0.7;
			transform: scale(0.6);
		}
		to {
			opacity: 0;
			transform: scale(1.5);
		}
	}
	@keyframes rt-post-card-spark {
		0% {
			opacity: 1;
			transform: rotate(var(--angle)) translateX(6px) scale(1);
		}
		70% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			transform: rotate(var(--angle)) translateX(var(--distance)) scale(0.2);
		}
	}
</style>
