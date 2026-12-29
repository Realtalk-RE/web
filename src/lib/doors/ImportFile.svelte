<script>
	import Button from '#lib/components/Button/Button.svelte';
	import Icon from '#lib/components/Icon/Icon.svelte';
	import DoorScreen from './DoorScreen.svelte';
	import { TEMPLATE_COLUMNS } from './columns.js';
	import { SAMPLE_FILE, SAMPLE_NAME } from './sample.js';
	import { ADD } from './links.js';
	import { pickFile } from './photo.js';

	let { onfile } = $props();

	const LARGEST_FILE = 2_000_000;
	const TYPES = '.csv,.tsv,.txt,text/csv';
	const template = `data:text/csv;charset=utf-8,${encodeURIComponent(`${TEMPLATE_COLUMNS.join(',')}\n`)}`;

	let problem = $state('');
	let over = $state(false);

	const open = (text, name) => (problem = onfile(text, name) || '');

	async function take(file) {
		problem = '';
		if (!file) return;
		if (/\.(xlsx?|numbers|ods|pdf)$/i.test(file.name))
			problem =
				'That isn’t a CSV file. Open it in your spreadsheet app, save or download it as a CSV, then choose that file here.';
		else if (file.size > LARGEST_FILE)
			problem = 'That file is too big. Choose a CSV smaller than 2 MB.';
		else {
			const text = await file.text().catch(() => null);
			if (text === null) problem = 'We couldn’t open that file. Try choosing it again.';
			else open(text, file.name);
		}
	}

	function drop(event) {
		event.preventDefault();
		over = false;
		take(event.dataTransfer.files[0]);
	}
</script>

<DoorScreen
	title="Import your portfolio"
	note="Already track your properties in a spreadsheet? Bring them all in at once."
>
	{#snippet top()}
		<Button variant="link" href={ADD}>‹ Add a property</Button>
	{/snippet}

	<div
		class="import__drop"
		class:import__drop--over={over}
		role="group"
		aria-label="Your spreadsheet"
		ondragover={(event) => {
			event.preventDefault();
			over = true;
		}}
		ondragleave={() => (over = false)}
		ondrop={drop}
	>
		<Icon name="spreadsheet" size={32} />
		<Button onclick={async () => take(await pickFile(TYPES))}>Choose your CSV file</Button>
		<span>or drag it here</span>
	</div>
	{#if problem}<p class="import__problem" role="alert">{problem}</p>{/if}
	<div class="import__links">
		<Button variant="link" href={template} download="my-doors-template.csv">
			Download a blank template
		</Button>
		<Button variant="link" onclick={() => open(SAMPLE_FILE, SAMPLE_NAME)}>
			Try it with a sample file
		</Button>
	</div>
	<div class="import__how">
		<h3>How it works</h3>
		<p>We read your file, fill in each property, and ask you only for what’s missing.</p>
		<p>Using Google Sheets or Excel? Save or download the sheet as a CSV first.</p>
		<p>
			Leave out logins, passwords and account numbers. If a column is labeled that way, we skip it.
		</p>
	</div>
</DoorScreen>

<style>
	.import__drop {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--rt-space-3);
		padding: var(--rt-space-7) var(--rt-space-4);
		border: 2px dashed var(--rt-line);
		border-radius: var(--rt-radius-well);
		color: var(--rt-ink-2);
	}
	.import__drop--over {
		border-color: var(--rt-blue);
		background: color-mix(in srgb, var(--rt-blue) 10%, transparent);
	}
	.import__links {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--rt-space-3);
	}
	.import__problem {
		margin: 0;
		color: var(--rt-error);
	}
	.import__how {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-2);
	}
	h3,
	p {
		margin: 0;
		font-size: var(--rt-body-size);
		line-height: var(--rt-body-line);
	}
	h3 {
		font-weight: var(--rt-weight-semibold);
	}
	.import__how p {
		color: var(--rt-ink-2);
	}
</style>
