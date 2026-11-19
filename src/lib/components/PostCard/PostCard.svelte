<script>
	/**
	 * RealTalk PostCard — canvas artboards 06 / N5. Rule 04: every post looks the same.
	 * A 40px avatar on a thread line (threadTop / threadBottom join it to the posts above and
	 * below), the handle, time and market tag, Bull / Bear at the end, the words, an optional
	 * embed (a PropertyCard, CalcBars or PostPoll, at most 400px wide), then Like / Reply /
	 * Repost / Share with counts.
	 * Sits straight on the screen ground inside a FeedColumn (no card behind it): 24px side
	 * padding, a Line between posts (divider) — the strokes are what outline each post. The
	 * actions spread evenly across the first 400px, so they line up post to post in any width
	 * of column.
	 *
	 * Each action owns a color: Like rose, Repost Up green, Reply Blue Text, Share and Views
	 * Ink 2 grey. Hover tints the action's color; `liked` / `reposted` hold it. Liking "whams":
	 * the heart springs past full size and settles, a rose ring swells and fades, and eight
	 * sparks fly out on an even polar spread with a little jitter. Reposting spins its arrows,
	 * Reply pops, Share lifts. Un-liking is quiet. `views` (a number) shows a Views count that
	 * only reads; `onview` fires once when half the post has been on screen. Every spatial part is skipped under prefers-reduced-motion (the color change
	 * still says it worked). Rose is a documented exception (tokens/colors.md), kept here.
	 * `mine` adds a More menu with Edit and Delete — only ever shown on the viewer's own post;
	 * the server enforces the same rule.
	 */
	import Avatar from '../Avatar/Avatar.svelte';
	import Tag from '../Tag/Tag.svelte';
	import Icon from '../Icon/Icon.svelte';
	import Badge from '../Badge/Badge.svelte';

	let {
		handle = '',
		handleHref = undefined, // links the handle to the author's profile
		verified = false, // Verified owner seal after the handle (artboard 11)
		proLabel = '', // pro disclosure, e.g. 'Agent' — required on every pro's post
		time = '',
		edited = false,
		cityLabel = '',
		cityHref = undefined,
		sentiment = '', // 'up' | 'down' | '' (none)
		sentimentLabel = '',
		body = '',
		likes = 0,
		comments = 0,
		reposts = 0,
		shares = undefined, // a number shows the Share action
		views = undefined, // a number shows the Views counter
		liked = false,
		reposted = false,
		mine = false,
		avatarSrc = '',
		threadTop = false,
		threadBottom = false,
		divider = true,
		onlike,
		onreply,
		onrepost,
		onshare,
		onview,
		onedit,
		ondelete,
		embed
	} = $props();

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
		const willLike = !liked;
		onlike?.(event);
		if (!willLike || reducedMotion()) return;
		whamKey += 1;
		sparks = Array.from({ length: SPARKS }, (_, i) => ({
			id: `${whamKey}-${i}`,
			angle: (360 / SPARKS) * i + (Math.random() * 2 - 1) * JITTER_DEG,
			distance: i % 2 ? 18 : 24,
			tone: i % 3
		}));
		clearTimeout(burstTimer);
		burstTimer = setTimeout(() => (sparks = []), BURST_MS + 200);
	}

	function handleReply(event) {
		replyKey += 1;
		onreply?.(event);
	}

	function handleRepost(event) {
		if (!reposted) repostKey += 1;
		onrepost?.(event);
	}

	function handleShare(event) {
		shareKey += 1;
		onshare?.(event);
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

<article class="rt-post-card" class:rt-post-card--divider={divider} use:reportView>
	<div class="rt-post-card__rail">
		<span class="rt-post-card__thread" class:rt-post-card__thread--on={threadTop}></span>
		<Avatar src={avatarSrc} seed={handle} alt="" size={40} />
		{#if threadBottom}<span class="rt-post-card__thread rt-post-card__thread--down"></span>{/if}
	</div>

	<div class="rt-post-card__main">
		<header class="rt-post-card__header">
			{#if handleHref}
				<a class="rt-post-card__handle rt-post-card__handle--link" href={handleHref}>{handle}</a>
			{:else}
				<span class="rt-post-card__handle">{handle}</span>
			{/if}
			{#if verified}<Badge kind="verified-owner" />{/if}
			{#if proLabel}<Badge kind="agent" label={proLabel} />{/if}
			<span class="rt-post-card__time">{time}{edited ? ' · Edited' : ''}</span>
			{#if cityLabel}<Tag kind="city" size="plain" label={cityLabel} href={cityHref} />{/if}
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

		{#if body}<p class="rt-post-card__body">{body}</p>{/if}

		{#if embed}<div class="rt-post-card__embed">{@render embed()}</div>{/if}

		<footer class="rt-post-card__actions">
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
				{likes}
			</button>
			<button type="button" class="rt-post-card__reply" aria-label="Reply" onclick={handleReply}>
				{#key replyKey}
					<span class="rt-post-card__glyph" class:rt-post-card__glyph--pop={replyKey > 0}>
						<Icon name="reply" size={20} />
					</span>
				{/key}{comments}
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
				{/key}{reposts}
			</button>
			{#if shares !== undefined}
				<button type="button" class="rt-post-card__share" aria-label="Share" onclick={handleShare}>
					{#key shareKey}
						<span class="rt-post-card__glyph" class:rt-post-card__glyph--lift={shareKey > 0}>
							<Icon name="share" size={20} />
						</span>
					{/key}{shares}
				</button>
			{/if}
			{#if views !== undefined}
				<span class="rt-post-card__views" role="img" aria-label="{views} views">
					<Icon name="eye" size={20} />{views}
				</span>
			{/if}
		</footer>
	</div>
</article>

<style>
	.rt-post-card {
		--rt-post-like: #f91880;
		--rt-post-like-soft: #ff7eb6;
		display: flex;
		gap: 0.75rem;
		padding: 0 var(--rt-container-inset, 1.5rem);
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}
	.rt-post-card--divider {
		border-bottom: 1px solid var(--rt-line);
	}
	@media (max-width: 767px) {
		.rt-post-card {
			padding: 0 var(--rt-container-inset, 1rem);
			gap: 0.625rem;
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
		height: 1.25rem;
	}
	.rt-post-card__thread--on,
	.rt-post-card__thread--down {
		background: var(--rt-line);
	}
	.rt-post-card__thread--down {
		flex: 1;
		height: auto;
		margin-top: 0.5rem;
	}

	.rt-post-card__main {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding: 1.25rem 0;
	}

	.rt-post-card__header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
	}
	.rt-post-card__handle {
		font-weight: 600;
	}
	.rt-post-card__handle--link {
		color: inherit;
		text-decoration: none;
	}
	.rt-post-card__handle--link:hover {
		text-decoration: underline;
	}
	.rt-post-card__handle--link:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: 2px;
	}
	.rt-post-card__time {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-post-card__end {
		display: flex;
		align-items: center;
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
	.rt-post-card__more-button:hover {
		background: var(--rt-wash);
	}
	.rt-post-card__menu {
		position: absolute;
		top: calc(100% + 0.25rem);
		right: -0.5rem;
		z-index: 2;
		display: flex;
		flex-direction: column;
		min-width: 9rem;
		padding: 0.375rem;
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
	.rt-post-card__menu button:hover {
		background: var(--rt-wash);
	}

	.rt-post-card__body {
		margin: 0;
		white-space: pre-line;
		overflow-wrap: anywhere;
	}

	.rt-post-card__embed {
		max-width: 25rem;
		margin-top: 0.25rem;
	}

	.rt-post-card__actions {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		max-width: 25rem;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.rt-post-card__actions button {
		display: flex;
		align-items: center;
		gap: 0.25rem;
		height: 2.75rem;
		margin: -0.5rem 0 -0.75rem;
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
	.rt-post-card__reply {
		--rt-action-tone: var(--rt-blue-text);
	}
	.rt-post-card__repost {
		--rt-action-tone: var(--rt-up);
	}
	.rt-post-card__share {
		--rt-action-tone: var(--rt-ink);
	}
	.rt-post-card__actions button {
		transition: color var(--rt-motion, 220ms) var(--rt-motion-ease-out, ease);
	}
	.rt-post-card__actions button:hover,
	.rt-post-card__actions .rt-post-card__action--on {
		color: var(--rt-action-tone);
	}
	.rt-post-card__views {
		display: flex;
		align-items: center;
		gap: 0.25rem;
		height: 2.75rem;
		margin: -0.5rem 0 -0.75rem;
		font-variant-numeric: tabular-nums;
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
			animation: rt-post-card-wham 520ms
				linear(0, 0.42 9%, 1.16 22%, 1.28 30%, 1.08 44%, 0.96 58%, 1.02 74%, 1) both;
		}
		.rt-post-card__glyph--pop {
			animation: rt-post-card-pop 380ms var(--rt-motion-ease-out, ease-out) both;
		}
		.rt-post-card__glyph--spin {
			animation: rt-post-card-spin 520ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
		}
		.rt-post-card__glyph--lift {
			animation: rt-post-card-lift 420ms var(--rt-motion-ease-out, ease-out) both;
		}
		.rt-post-card__actions button:active .rt-post-card__glyph,
		.rt-post-card__actions button:active .rt-post-card__heart {
			transform: scale(0.85);
		}
		.rt-post-card__ring {
			animation: rt-post-card-ring 420ms cubic-bezier(0.2, 0.7, 0.3, 1) forwards;
		}
		.rt-post-card__spark {
			animation-name: rt-post-card-spark;
			animation-timing-function: cubic-bezier(0.15, 0.8, 0.3, 1);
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
			transform: scale(2.1);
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
