<script>
	/** Canvas artboard 13 — Settings · desktop and mobile. Same sections, rows and state as the canvas. */
	import SettingsList from '#lib/components/SettingsList/SettingsList.svelte';

	let toggles = $state({
		twoStep: true,
		priceCuts: true,
		replies: true,
		polls: false,
		weekly: true,
		privateProfile: false,
		showNumbers: true,
		hideLikes: false,
		hidePros: false
	});

	const link = (icon, label, value = '', sub = '', extra = {}) => ({
		kind: 'link',
		icon,
		label,
		value,
		sub,
		...extra
	});
	const tog = (icon, label, key, sub = '', extra = {}) => ({
		kind: 'toggle',
		icon,
		label,
		key,
		sub,
		...extra
	});

	const sections = {
		account: {
			label: 'Account',
			icon: 'account',
			sub: 'Email, password, sign-in, bank',
			rows: [
				link('mail', 'Email', 'Verified'),
				link('key', 'Password', 'Changed Sep 2'),
				tog(
					'shield',
					'Two-step sign-in',
					'twoStep',
					'A code each time you sign in on a new device'
				),
				link('bank', 'Connected bank', 'Checking ··42'),
				link('trash', 'Delete account', '', '', { danger: true })
			]
		},
		verify: {
			label: 'Verification',
			icon: 'verify',
			note: 'Badges are earned by proof. They can’t be bought.',
			rows: [
				link('home', 'Verified owner', '3 doors', 'Matched to county deed records · Nov 1', {
					chip: 'Verified'
				}),
				link('check', 'Verified closes', '2'),
				link(
					'briefcase',
					'Pro disclosure',
					'Not a pro',
					'Agents, lenders and wholesalers must turn this on'
				)
			]
		},
		billing: {
			label: 'Plan and billing',
			icon: 'billing',
			note: 'We never renew for more than you agreed to.',
			rows: [
				link('star', 'RealTalk Plus', '$12/mo', 'One flat price. No per-door fees, no add-ons.', {
					chip: 'Current plan'
				}),
				link('billing', 'Payment method', 'Visa ending 18'),
				link('receipt', 'Receipts', '4'),
				link('x', 'Cancel plan', '', 'One click. You keep access until Dec 10.', { danger: true })
			]
		},
		notify: {
			label: 'Notifications',
			icon: 'bell',
			rows: [
				tog('trend-down', 'Price cuts in my markets', 'priceCuts'),
				tog('reply', 'Replies and mentions', 'replies'),
				tog('poll', 'Poll results', 'polls', 'When a poll you voted on closes', { chip: 'New' }),
				tog('mail', 'Weekly email', 'weekly', 'One summary, Sunday morning'),
				link('moon', 'Quiet hours', '10 PM – 7 AM')
			]
		},
		privacy: {
			label: 'Privacy',
			icon: 'lock',
			rows: [
				tog('lock', 'Private profile', 'privateProfile'),
				tog(
					'eye',
					'Show portfolio numbers',
					'showNumbers',
					'Cash flow and door count on your profile'
				),
				link('chat', 'Who can message you', 'People you follow'),
				link('block', 'Blocked profiles', '2')
			]
		},
		content: {
			label: 'Content preferences',
			icon: 'sliders',
			rows: [
				link('mute', 'Muted profiles', '5'),
				link('hide', 'Hidden words', '3'),
				tog('heart-off', 'Hide like counts', 'hideLikes'),
				tog('briefcase', 'Hide posts from pros', 'hidePros', 'Agents, lenders and wholesalers')
			]
		},
		markets: {
			label: 'Markets',
			icon: 'pin',
			rows: [link('pin', 'Markets you follow', 'PHX, IND'), link('home', 'Home market', 'PHX')]
		},
		data: {
			label: 'Import and export',
			icon: 'download',
			sub: 'Your data is yours',
			note: 'Leave anytime and take every number with you.',
			rows: [
				link('sheet', 'Import a spreadsheet'),
				link('upload', 'Import from another app'),
				link('download', 'Export everything', 'CSV'),
				link('book', 'Download my data')
			]
		},
		help: {
			label: 'Help',
			icon: 'help',
			rows: [
				link('book', 'Help center'),
				link('chat', 'Contact a person', 'Replies in a day'),
				link('info', 'Terms and privacy')
			]
		}
	};

	let selected = $state('account');
	let mobileOpen = $state('');

	const nav = (ids, onpick) =>
		ids.map((id) => ({
			id,
			icon: sections[id].icon,
			label: sections[id].label,
			sub: sections[id].sub,
			onclick: () => onpick(id)
		}));
	const section = (id) => ({
		label: sections[id].label,
		note: sections[id].note,
		rows: sections[id].rows.map((r, i) => ({
			...r,
			id: `${id}-${i}`,
			checked: r.kind === 'toggle' ? toggles[r.key] : undefined,
			onchange: r.kind === 'toggle' ? (on) => (toggles[r.key] = on) : undefined
		}))
	});
</script>

<section class="board">
	<p class="board__no">13 · Settings · desktop and mobile</p>

	<div class="layout">
		<div class="desktop">
			<SettingsList
				variant="desktop"
				groups={[{ items: nav(Object.keys(sections), (id) => (selected = id)) }]}
				selectedId={selected}
				section={section(selected)}
			/>
		</div>

		<div class="mobile">
			<span class="note">Mobile · tap a row to go in</span>
			<div class="phone">
				{#if mobileOpen}
					<SettingsList section={section(mobileOpen)} onback={() => (mobileOpen = '')} />
				{:else}
					<SettingsList
						profile={{
							name: 'Jason Coawette',
							handle: 'jasoncoawette · 3 doors',
							avatarSrc: '/design/people/person_6.svg',
							verified: true
						}}
						groups={[
							{
								label: 'You',
								items: nav(['account', 'verify', 'billing'], (id) => (mobileOpen = id))
							},
							{
								label: 'Activity',
								items: nav(['notify', 'privacy', 'content', 'markets'], (id) => (mobileOpen = id))
							},
							{ label: 'Your data', items: nav(['data', 'help'], (id) => (mobileOpen = id)) }
						].map((g) => ({ ...g, items: g.items.map(({ sub, ...item }) => item) }))}
					/>
				{/if}
			</div>
		</div>
	</div>
</section>

<style>
	.board {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	.board__no,
	.note {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.layout {
		display: flex;
		flex-wrap: wrap;
		gap: 4rem;
		align-items: flex-start;
		margin-top: 3rem;
	}
	.desktop {
		flex: 1 1 36rem;
		min-width: 0;
	}
	.mobile {
		flex: none;
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		max-width: 100%;
	}
	.mobile .note {
		height: 2.5rem;
		display: flex;
		align-items: flex-end;
	}
	/* A 390 × 844 phone screen, as drawn on the canvas. */
	.phone {
		width: 24.375rem;
		max-width: 100%;
		height: 52.75rem;
		overflow-y: auto;
		box-sizing: border-box;
		padding: 3.5rem 1rem 2rem;
		background: var(--rt-screen);
		border-radius: var(--rt-radius-squircle-40);
		corner-shape: var(--rt-corner-shape);
		box-shadow: var(--rt-shadow-lift);
	}
</style>
