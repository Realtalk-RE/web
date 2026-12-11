<script>
	import Seo from '#lib/Seo.svelte';
	import SubjectPage from '#lib/learn/lesson/SubjectPage.svelte';
	import { subjectFor } from '#lib/learn/library.js';

	let { data } = $props();

	const subject = $derived(subjectFor(data.subjectId));
</script>

<Seo title={subject.name} description={subject.intro} />

<SubjectPage
	subjectId={subject.id}
	name={subject.name}
	intro={subject.intro}
	icon={subject.icon}
	disclaimer={subject.disclaimer}
	topics={subject.topics}
	readHref={(t) => `/learn/${subject.id}/${t.id}`}
/>
