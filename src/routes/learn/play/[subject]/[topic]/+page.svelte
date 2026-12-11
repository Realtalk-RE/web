<script>
	import Seo from '#lib/Seo.svelte';
	import LessonPlayer from '#lib/learn/lesson/LessonPlayer.svelte';
	import { lessonFor } from '#lib/learn/lesson/build.js';

	let { data } = $props();

	const lesson = $derived(lessonFor(data.subjectId, data.topicId));
</script>

<Seo
	title="{lesson.title} · Lesson"
	description="An interactive lesson on {lesson.title.toLowerCase()} from RealTalk Learn."
/>

{#key lesson.topicId}
	<LessonPlayer {lesson} exitHref="/learn/{lesson.subjectId}" />
{/key}
