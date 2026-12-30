<script>
	import Avatar from '#lib/components/Avatar/Avatar.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import Card from '#lib/components/Card/Card.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import Skeleton from '#lib/components/Skeleton/Skeleton.svelte';
	import { ROLES, STATE_LABEL, peopleByRole } from './squad.js';

	let { owner, data, loading = false, busy = '', onfind, onremove } = $props();

	const branches = $derived(
		ROLES.map((role) => {
			const [lead, ...others] = peopleByRole(data, role.id);
			return { role, lead, others };
		})
	);
</script>

<div class="chart">
	<div class="chart__owner">
		<Card flat padding="var(--rt-space-4)">
			<span class="chart__row">
				<Avatar size={36} src={owner.avatar} seed={owner.seed} alt="" />
				<span class="chart__words">
					<b>You</b>
					<span>{owner.name}</span>
				</span>
			</span>
		</Card>
	</div>

	<ul class="chart__branches">
		{#each branches as { role, lead, others } (role.id)}
			<li class="chart__branch">
				<span class="chart__role">
					<span class="chart__icon"><Icon name={role.icon} size={16} /></span>
					<b>{role.label}</b>
				</span>
				<div class="chart__lead">
					{#if loading}
						<Card flat padding="var(--rt-space-4)">
							<span class="chart__row">
								<Skeleton kind="circle" height="2.25rem" />
								<span class="chart__words">
									<b><Skeleton width="7rem" /></b>
									<span><Skeleton width="5rem" /></span>
								</span>
							</span>
						</Card>
					{:else if lead}
						{@render person(lead)}
					{:else}
						<Card flat padding="var(--rt-space-4)">
							<span class="chart__words">
								<b>Open seat</b>
								<span class="chart__job">{role.job}</span>
							</span>
						</Card>
					{/if}
				</div>
				<ul class="chart__reports">
					{#each others as invite (invite.id)}
						<li class="chart__report">{@render person(invite)}</li>
					{/each}
					<li class="chart__report">
						<Button
							variant="tint"
							size="compact"
							aria-label="Find {role.label.toLowerCase()}"
							onclick={() => onfind(role.id)}
						>
							<Icon name="plus" size={16} />Find
						</Button>
					</li>
				</ul>
			</li>
		{/each}
	</ul>
</div>

{#snippet person(invite)}
	{@const action = invite.status === 'pending' ? 'Cancel invite to' : 'Remove'}
	<Card flat padding="var(--rt-space-4)">
		<span class="chart__row">
			<Avatar size={36} stock={false} src={invite.person.avatar} seed={invite.person.name} alt="" />
			<span class="chart__words">
				<b title={invite.person.name}>{invite.person.name}</b>
				<span>{STATE_LABEL[invite.status]}</span>
			</span>
			<Button
				variant="ghost-quiet"
				size="small"
				shape="circle"
				aria-label="{action} {invite.person.name}"
				title="{action} {invite.person.name}"
				disabled={busy === invite.id}
				onclick={() => onremove(invite.id)}
			>
				<Icon name="x" size={16} />
			</Button>
		</span>
	</Card>
{/snippet}

<style>
	.chart {
		--chart-gap: var(--rt-space-3);
		--chart-drop: var(--rt-space-5);
		--chart-line: 1px solid var(--rt-line);
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.chart__branches,
	.chart__reports {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.chart__branches {
		display: flex;
		flex-direction: column;
	}
	.chart__branch {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
		min-width: 0;
		padding: var(--chart-drop) 0 0 var(--chart-drop);
	}
	.chart__branch::before,
	.chart__role::before,
	.chart__report::before,
	.chart__report::after {
		content: '';
		position: absolute;
	}
	.chart__branch::before {
		top: 0;
		bottom: 0;
		left: var(--rt-space-2);
		border-left: var(--chart-line);
	}
	.chart__branch:last-child::before {
		bottom: auto;
		height: calc(var(--chart-drop) + 0.5lh);
	}
	.chart__role {
		position: relative;
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		white-space: nowrap;
	}
	.chart__role::before {
		top: 50%;
		right: calc(100% + var(--rt-space-1));
		width: calc(var(--chart-drop) - var(--rt-space-2) - var(--rt-space-1));
		border-top: var(--chart-line);
	}
	.chart__icon {
		display: inline-flex;
		color: var(--rt-blue-text);
	}
	.chart b {
		font-weight: 600;
	}
	.chart__reports {
		display: flex;
		flex-direction: column;
	}
	.chart__lead,
	.chart__reports,
	.chart__report {
		min-width: 0;
	}
	.chart__report {
		position: relative;
		padding: 0 0 var(--rt-space-2) var(--chart-drop);
	}
	.chart__report:last-child {
		padding-bottom: 0;
	}
	.chart__report::before {
		top: calc(var(--rt-space-2) * -1);
		bottom: 0;
		left: var(--rt-space-3);
		border-left: var(--chart-line);
	}
	.chart__report:last-child::before {
		bottom: 50%;
	}
	.chart__report::after {
		top: 50%;
		left: var(--rt-space-3);
		width: calc(var(--chart-drop) - var(--rt-space-3));
		border-top: var(--chart-line);
	}
	.chart__report:not(:last-child)::after {
		top: calc(50% - var(--rt-space-1));
	}
	.chart__row {
		display: flex;
		align-items: center;
		gap: var(--rt-space-2);
		min-width: 0;
	}
	.chart__words {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
	}
	.chart__words b,
	.chart__words > span {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.chart__words > span {
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.chart__words > .chart__job {
		white-space: normal;
	}

	@media (min-width: 72rem) {
		.chart__owner {
			position: relative;
			align-self: center;
			width: 16rem;
			padding-bottom: var(--chart-drop);
		}
		.chart__owner::after {
			content: '';
			position: absolute;
			bottom: 0;
			left: 50%;
			height: var(--chart-drop);
			border-left: var(--chart-line);
		}
		.chart__branches {
			display: grid;
			grid-template-columns: repeat(4, minmax(0, 1fr));
			grid-template-rows: auto auto auto;
			gap: var(--rt-space-2) var(--chart-gap);
		}
		.chart__branch {
			display: grid;
			grid-row: span 3;
			grid-template-rows: subgrid;
			padding: var(--chart-drop) 0 0;
		}
		.chart__branch::before,
		.chart__branch:last-child::before {
			bottom: auto;
			left: calc(var(--chart-gap) / -2);
			right: calc(var(--chart-gap) / -2);
			height: 0;
			border-left: 0;
			border-top: var(--chart-line);
		}
		.chart__branch:first-child::before {
			left: 50%;
		}
		.chart__branch:last-child::before {
			right: 50%;
		}
		.chart__role {
			justify-content: center;
		}
		.chart__role::before {
			top: calc(var(--chart-drop) * -1);
			right: auto;
			left: 50%;
			width: 0;
			height: calc(var(--chart-drop) - var(--rt-space-1));
			border-top: 0;
			border-left: var(--chart-line);
		}
	}
</style>
