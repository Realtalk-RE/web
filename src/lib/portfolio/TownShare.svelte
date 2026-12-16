<script>
	import Sheet from '#lib/components/Sheet/Sheet.svelte';
	import SheetHeader from '#lib/components/SheetHeader/SheetHeader.svelte';
	import ChoiceList from '#lib/components/ChoiceList/ChoiceList.svelte';
	import Button from '#lib/components/Button/Button.svelte';
	import { TOWN_NOTES, TOWN_OPTIONS, townChoice, townFileName, townLink } from './townShare.js';

	let { open = $bindable(false), handle = '', visibility = null, onchange, capture } = $props();

	let notice = $state('');
	let busy = $state(false);

	const choice = $derived(townChoice(visibility));
	const link = $derived(handle ? townLink(globalThis.location?.origin ?? '', handle) : '');
	const shared = $derived(choice !== 'private');

	async function copyLink() {
		try {
			await navigator.clipboard.writeText(link);
			notice = 'Link copied.';
		} catch {
			notice = 'Copy the link from the box.';
		}
	}

	async function shareImage() {
		busy = true;
		notice = '';
		try {
			const blob = await capture?.();
			if (!blob) {
				notice = 'The town is still loading. Try again in a moment.';
				return;
			}
			const file = new File([blob], townFileName(handle), { type: 'image/png' });
			if (navigator.canShare?.({ files: [file] })) {
				await navigator.share({ files: [file], url: shared ? link : undefined });
				return;
			}
			const url = URL.createObjectURL(blob);
			const anchor = document.createElement('a');
			anchor.href = url;
			anchor.download = file.name;
			anchor.click();
			URL.revokeObjectURL(url);
			notice = 'Image saved.';
		} catch (error) {
			if (error?.name !== 'AbortError') notice = 'Could not make the image.';
		} finally {
			busy = false;
		}
	}
</script>

<Sheet bind:open label="Share my town" closeLabel="Close" fit>
	<div class="town-share">
		<SheetHeader title="Share my town" onclose={() => (open = false)} />
		<p class="town-share__note">
			Choose who can see your homes. Your town is private until you change this.
		</p>
		<ChoiceList
			label="Who can see my town"
			layout="column"
			options={TOWN_OPTIONS}
			selected={[choice]}
			onpick={(id) => onchange?.(id)}
		/>
		<p class="town-share__note">{TOWN_NOTES[choice]}</p>
		<p class="town-share__note">
			To place a home on the map, RealTalk looks its address up with Photon, a free address search
			service, and saves the spot to your account. The street address itself is never shown to
			others.
		</p>
		{#if shared}
			<p class="town-share__link">{link}</p>
			<div class="town-share__actions">
				<Button size="compact" onclick={copyLink}>Copy link</Button>
				<Button variant="outline" size="compact" disabled={busy} onclick={shareImage}>
					Share image
				</Button>
			</div>
		{:else}
			<div class="town-share__actions">
				<Button variant="outline" size="compact" disabled={busy} onclick={shareImage}>
					Share image only
				</Button>
			</div>
		{/if}
		<p class="town-share__status" role="status">{notice}</p>
	</div>
</Sheet>

<style>
	.town-share {
		display: flex;
		flex-direction: column;
		gap: var(--rt-space-3);
		padding: var(--rt-space-5);
	}
	.town-share__note,
	.town-share__status {
		margin: 0;
		font-size: var(--rt-meta-size);
		line-height: var(--rt-meta-line);
		color: var(--rt-ink-2);
	}
	.town-share__link {
		margin: 0;
		overflow-wrap: anywhere;
		user-select: all;
		font-size: var(--rt-body-size);
		color: var(--rt-ink);
	}
	.town-share__status:empty {
		display: none;
	}
	.town-share__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--rt-space-2);
	}
</style>
