<script>
	import Skeleton from '../Skeleton/Skeleton.svelte';
	import Avatar from '../Avatar/Avatar.svelte';
	import Icon from '../Icon/Icon.svelte';
	import Logo from '../Logo/Logo.svelte';
	import Button from '../Button/Button.svelte';
	import ListRow from '../ListRow/ListRow.svelte';
	import StarRating from '../StarRating/StarRating.svelte';
	import Surface from '../Surface/Surface.svelte';

	let {
		avatarSrc = '',
		staff = false,
		verified = false,
		role = '',
		roleIcon = 'briefcase',
		place = '',
		business = null,
		name = '',
		handle = '',
		bio = '',
		meta = [],
		followers = 0,
		following = 0,
		isFollowing = false,
		actions = true,
		messageable = true,
		followable = true,
		loading = false,
		onedit,
		onshare,
		onsettings,
		onphoto,
		onfollow,
		onfollowers,
		onfollowing,
		onmessage,
		onsearch,
		cover = '',
		stats = [],
		reminders = 0,
		onreminders
	} = $props();

	const seed = $derived(handle.replace(/^@/, '') || name);
</script>

{#snippet count(value, word, open)}
	{#if open}
		<button type="button" class="rt-profile-header__count" onclick={open}>
			<b>{value.toLocaleString('en-US')}</b>
			{word}
		</button>
	{:else}
		<span><b>{value.toLocaleString('en-US')}</b> {word}</span>
	{/if}
{/snippet}

<div
	class="rt-profile-header"
	class:rt-profile-header--cover={cover}
	class:rt-profile-header--public={actions && !onedit}
>
	{#if cover}
		<div class="rt-profile-header__cover"><img src={cover} alt="" /></div>
	{/if}
	<div class="rt-profile-header__body">
		<div class="rt-profile-header__top">
			{#if loading}
				<span class="rt-profile-header__avatar"
					><Skeleton kind="circle" height="var(--rt-profile-avatar)" /></span
				>
			{:else if onphoto}
				<button
					type="button"
					class="rt-profile-header__avatar rt-profile-header__avatar--button"
					aria-label="Change your photo"
					onclick={onphoto}
				>
					<Avatar src={avatarSrc} {seed} alt={name} size={134} />
					<span class="rt-profile-header__photo-badge"><Icon name="photo" size={16} /></span>
				</button>
			{:else if staff}
				<span class="rt-profile-header__avatar rt-profile-header__avatar--staff"><Logo kind="tile" size={134} label={name} /></span>
			{:else}
				<span class="rt-profile-header__avatar"><Avatar src={avatarSrc} {seed} alt={name} size={134} /></span>
			{/if}
			{#if onedit}
				<div class="rt-profile-header__tools">
					<button type="button" aria-label="Share profile" onclick={onshare}>
						<Icon name="share" size={18} />
					</button>
					{#if onreminders}
						<button
							type="button"
							class="rt-profile-header__bell"
							aria-label={reminders ? `Reminders, ${reminders} due` : 'Reminders'}
							onclick={onreminders}
						>
							<Icon name="bell" size={18} />
							{#if reminders}<span class="rt-profile-header__dot">{reminders}</span>{/if}
						</button>
					{/if}
					{#if onsettings}
						<button type="button" aria-label="Settings" onclick={onsettings}>
							<Icon name="sliders" size={18} />
						</button>
					{/if}
				</div>
			{:else if actions}
				<div class="rt-profile-header__buttons">
					{#if onsearch}
						<Button variant="tertiary" size="compact" shape="circle" aria-label="Search posts" onclick={onsearch}>
							<Icon name="search" size={20} />
						</Button>
					{/if}
					{#if messageable}
						<Button variant="tertiary" size="compact" shape="circle" aria-label="Message" onclick={onmessage}>
							<Icon name="mail" size={20} />
						</Button>
					{/if}
					{#if followable}
						<Button
							variant={isFollowing ? 'tertiary' : 'primary'}
							size="compact"
							disabled={loading}
							onclick={onfollow}>{isFollowing ? 'Following' : 'Follow'}</Button
						>
					{/if}
				</div>
			{/if}
		</div>

		<div class="rt-profile-header__who">
			<h1 class="rt-profile-header__name">
				{#if loading && !name}<Skeleton width="10rem" />{:else}{name}{/if}
				{#if staff || verified}<span class="rt-profile-header__verified" role="img" aria-label="Verified"
						><Icon name="verify" size={24} weight="fill" /></span
					>{/if}
			</h1>
			{#if loading && !handle}<span class="rt-profile-header__soft"><Skeleton width="7rem" /></span
				>{:else if handle}<span class="rt-profile-header__soft">{handle}</span>{/if}
		</div>

		{#if actions}
			<div class="rt-profile-header__counts">
				{#if loading}
					<Skeleton width="12rem" />
				{:else}
					{@render count(following, 'Following', onfollowing)}
					{@render count(followers, followers === 1 ? 'Follower' : 'Followers', onfollowers)}
				{/if}
			</div>
		{/if}

		{#if loading}<p class="rt-profile-header__bio"><Skeleton width="80%" /></p>{:else if bio}<p
				class="rt-profile-header__bio">{bio}</p
			>{/if}

		{#if !loading && (role || place)}
			<div class="rt-profile-header__trade">
				{#if role}
					<span class="rt-profile-header__role"><Icon name={roleIcon} size={16} />{role}</span>
				{/if}
				{#if place}<span>{place}</span>{/if}
			</div>
		{/if}

		{#if loading}
			<div class="rt-profile-header__meta">
				<span><Skeleton width="8rem" /></span>
				<span><Skeleton width="5rem" /></span>
			</div>
		{:else if meta.length}
			<div class="rt-profile-header__meta">
				{#each meta as item, i (i)}
					<span>
						{#if typeof item === 'object' && item.icon}<Icon name={item.icon} size={16} />{/if}
						{#if item.loading}<Skeleton width="5rem" />{:else}{typeof item === 'object' ? item.label : item}{/if}
					</span>
				{/each}
			</div>
		{/if}

		{#if business && !loading}
			<div class="rt-profile-header__business">
				<Surface padded={false}>
					<div class="rt-profile-header__business-row">
						<ListRow
							title={business.name}
							sub={business.note ?? 'Their business'}
							divider={false}
							onclick={business.onopen}
						>
							{#snippet leading()}
								<span class="rt-profile-header__shop"><Icon name="storefront" size={20} /></span>
							{/snippet}
							{#snippet trailing()}
								{#if business.reviews}
									<StarRating value={business.rating} reviews={business.reviews} />
								{/if}
							{/snippet}
						</ListRow>
					</div>
				</Surface>
			</div>
		{/if}

		{#if stats.length}
			<dl class="rt-profile-header__stats">
				{#each stats as stat (stat.label)}
					<div class="rt-profile-header__stat">
						<dt>{stat.label}</dt>
						<dd>
							{#if loading}<Skeleton width="2rem" />{:else}{stat.value.toLocaleString('en-US')}{/if}
						</dd>
					</div>
				{/each}
			</dl>
		{/if}

		{#if onedit}<div class="rt-profile-header__actions">
				<button type="button" class="rt-profile-header__message" onclick={onedit}>Edit profile</button>
			</div>{/if}

	</div>
</div>

<style>
	.rt-profile-header {
		--rt-profile-avatar: 8.375rem;
		font-family: var(--rt-font-family);
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
		color: var(--rt-ink);
	}

	.rt-profile-header__body {
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: var(--rt-space-5) var(--rt-gutter) 0;
	}

	.rt-profile-header__top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
	}
	.rt-profile-header__avatar {
		position: relative;
		display: flex;
		border-radius: 50%;
	}

	.rt-profile-header__avatar :global(.rt-avatar),
	.rt-profile-header__avatar :global(.rt-logo--tile) {
		width: var(--rt-profile-avatar) !important;
		height: var(--rt-profile-avatar) !important;
	}
	.rt-profile-header__avatar :global(.rt-avatar__generated svg) {
		width: 50%;
		height: 50%;
	}

	.rt-profile-header__avatar--staff {
		overflow: hidden;
	}
	.rt-profile-header__avatar--staff :global(.rt-logo--tile) {
		border-radius: 50% !important;
	}

	.rt-profile-header__avatar--button {
		padding: 0;
		border: 0;
		background: none;
		cursor: pointer;
	}
	.rt-profile-header__photo-badge {
		position: absolute;
		right: 0.25rem;
		bottom: 0.25rem;
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		background: var(--rt-paper);
		color: var(--rt-ink);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.rt-profile-header__tools {
		display: flex;
		gap: 0.5rem;
	}
	.rt-profile-header__tools button,
	.rt-profile-header__message {
		border: 0;
		background: var(--rt-paper);
		box-shadow: inset 0 0 0 1px var(--rt-line);
		color: var(--rt-ink);
		cursor: pointer;
	}
	.rt-profile-header__tools button {
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.rt-profile-header__bell {
		position: relative;
	}
	.rt-profile-header__dot {
		position: absolute;
		top: -0.125rem;
		right: -0.125rem;
		min-width: 1.125rem;
		height: 1.125rem;
		padding: 0 0.25rem;
		border-radius: var(--rt-radius-pill);
		background: var(--rt-cta);
		color: var(--rt-on-cta);
		font-size: var(--rt-meta-size);
		line-height: 1.125rem;
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	.rt-profile-header__cover {
		height: 11rem;
		overflow: hidden;
		background: var(--rt-wash);
	}
	.rt-profile-header__cover img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.rt-profile-header--cover .rt-profile-header__top {
		align-items: flex-end;
		margin-top: calc(var(--rt-space-5) * -1 - var(--rt-profile-avatar) / 2);
	}
	.rt-profile-header--cover .rt-profile-header__avatar {
		box-shadow: 0 0 0 4px var(--rt-paper);
	}

	.rt-profile-header__stats {
		display: flex;
		gap: var(--rt-space-6);
		margin: 0;
	}
	.rt-profile-header__stat {
		display: flex;
		flex-direction: column-reverse;
	}
	.rt-profile-header__stat dt {
		color: var(--rt-ink-2);
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
	}
	.rt-profile-header__stat dd {
		margin: 0;
		font-size: var(--rt-paragraph-large-size);
		line-height: var(--rt-body-line);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	.rt-profile-header__who {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.rt-profile-header__verified {
		display: inline-flex;
		margin-left: var(--rt-space-2);
		vertical-align: middle;
		color: var(--rt-blue-text);
	}
	.rt-profile-header__name {
		margin: 0;
		font-size: var(--rt-title-size);
		line-height: var(--rt-title-line);
		font-weight: var(--rt-title-weight);
		letter-spacing: var(--rt-title-tracking);
	}
	.rt-profile-header__soft {
		color: var(--rt-ink-2);
	}
	.rt-profile-header__soft b {
		color: var(--rt-ink);
		font-weight: 600;
	}
	.rt-profile-header__count {
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		cursor: pointer;
	}
	.rt-profile-header__count:hover {
		text-decoration: underline;
	}
	.rt-profile-header__count:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	.rt-profile-header__bio {
		margin: 0;
	}

	.rt-profile-header__meta {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem var(--rt-space-5);
		color: var(--rt-ink-2);
	}
	.rt-profile-header__meta span {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-2);
	}

	.rt-profile-header__counts {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-1) var(--rt-space-5);
		color: var(--rt-ink-2);
	}
	.rt-profile-header__counts b {
		color: var(--rt-ink);
		font-weight: 600;
	}
	.rt-profile-header__trade {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--rt-space-2);
		color: var(--rt-ink-2);
	}
	.rt-profile-header__role {
		display: inline-flex;
		align-items: center;
		gap: var(--rt-space-1);
		padding: 0 var(--rt-space-2);
		border-radius: var(--rt-radius-pill);
		background: var(--rt-wash);
		color: var(--rt-ink);
		font-weight: 600;
	}
	.rt-profile-header__business {
		padding-top: var(--rt-space-2);
	}
	.rt-profile-header__business-row {
		padding: var(--rt-space-1) var(--rt-space-3);
	}
	.rt-profile-header__shop {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 2.75rem;
		height: 2.75rem;
		border-radius: var(--rt-space-3);
		corner-shape: var(--rt-corner-shape);
		background: color-mix(in srgb, var(--rt-blue) 10%, transparent);
		color: var(--rt-blue-text);
	}
	.rt-profile-header__buttons {
		display: flex;
		gap: var(--rt-space-2);
	}

	.rt-profile-header--public {
		--rt-profile-avatar: 4rem;
	}
	.rt-profile-header--public .rt-profile-header__body {
		position: relative;
	}
	.rt-profile-header--public .rt-profile-header__name {
		font-size: var(--rt-h4-size);
		line-height: var(--rt-h4-line);
		font-weight: var(--rt-h4-weight);
		letter-spacing: var(--rt-h4-tracking);
	}
	@media (min-width: 768px) {
		.rt-profile-header--public .rt-profile-header__buttons {
			position: absolute;
			top: calc(var(--rt-space-5) + var(--rt-profile-avatar) + 1.25rem);
			right: var(--rt-gutter);
		}
		.rt-profile-header--public .rt-profile-header__who {
			padding-right: calc(var(--rt-space-8) * 3.25);
		}
	}

	.rt-profile-header__actions {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(0, 1fr));
		gap: 0.5rem;
		max-width: 38.5rem;
		padding-top: 0.25rem;
	}
	.rt-profile-header__message {
		height: 2.75rem;
		border-radius: var(--rt-radius-pill);
		font: inherit;
		font-weight: 600;
	}
	.rt-profile-header button:focus-visible {
		outline: var(--rt-focus-ring);
		outline-offset: var(--rt-focus-offset);
	}
	@media (max-width: 767px) {
		.rt-profile-header__business :global(.rt-star-rating__reviews) {
			display: none;
		}
		.rt-profile-header {
			--rt-profile-avatar: 5rem;
		}
		.rt-profile-header__cover {
			height: 7.5rem;
		}
	}
</style>
