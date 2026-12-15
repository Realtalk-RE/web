<script>
	import StatementTable from '#lib/components/StatementTable/StatementTable.svelte';
</script>

<div style="max-width: 40rem; margin: 2rem auto; padding: 1rem;">
	<StatementTable
		columns={['Scope of work', 'Materials', 'Labor', 'Total']}
		rows={[
			{ label: 'Kitchen', values: ['$8,400', '$6,200', '$14,600'] },
			{ label: 'Flooring', values: ['$3,100', '$2,800', '$5,900'] },
			{ label: 'Permits', values: ['', '', '$750'] }
		]}
		summary={[
			{ label: 'Subtotal', value: '$21,250' },
			{ label: 'Contingency · 10%', value: '$2,125' },
			{ label: 'Total', value: '$23,375', strong: true }
		]}
	/>
</div>
