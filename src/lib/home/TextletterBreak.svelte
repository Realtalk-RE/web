<script>
	import FeedBanner from '#lib/components/FeedBanner/FeedBanner.svelte';

	const stats = [
		{ label: 'David’s free textletter', value: 'Every week' },
		{ label: 'Rates, news and one thing to do', value: 'By text' },
		{
			label: 'What’s a textletter?',
			value: 'A newsletter by text',
			note: 'One text a week. Free. Reply STOP anytime.'
		}
	];
</script>

<FeedBanner
	title="Behind the Shine"
	{stats}
	action={{ label: 'Sign up free', href: '/behind-the-shine' }}
	link={{ label: 'See what’s inside', href: '/behind-the-shine' }}
>
	{#snippet art()}
		<img class="shine-art" src="/brand/david-happy.png" alt="" />
	{/snippet}
</FeedBanner>

<style>
	.shine-art {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
</style>
