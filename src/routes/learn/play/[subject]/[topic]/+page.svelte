<script>
	import { page } from '$app/state';
	import Seo from '#lib/Seo.svelte';
	import LessonPlayer from '#lib/learn/lesson/LessonPlayer.svelte';
	import { lessonFor } from '#lib/learn/lesson/build.js';
	import { fromPath } from '#lib/learn/path.js';

	let { data } = $props();

	const lesson = $derived(lessonFor(data.subjectId, data.topicId));
	const exitHref = $derived(fromPath(page.url) ? '/learn' : `/learn/${lesson.subjectId}`);
</script>

<Seo
	title="{lesson.title} · Lesson"
	description="An interactive lesson on {lesson.title.toLowerCase()} from RealTalk Learn."
/>

{#key lesson.topicId}
	<LessonPlayer {lesson} {exitHref} />
{/key}
