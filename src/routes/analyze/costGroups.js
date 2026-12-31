const GROUPS = {
	Mortgage: ['debt', 'Mortgage'],
	'Loan payments': ['debt', 'Mortgage'],
	'Property tax': ['other', 'Taxes and insurance'],
	Insurance: ['other', 'Taxes and insurance'],
	Expenses: ['other', 'Expenses'],
	HOA: ['hoa', 'HOA'],
	Vacancy: ['reserve', 'Reserves'],
	Repairs: ['reserve', 'Reserves'],
	CapEx: ['reserve', 'Reserves'],
	Management: ['manage', 'Management'],
	Manager: ['manage', 'Management']
};
const ORDER = ['debt', 'other', 'hoa', 'reserve', 'manage'];

export function costGroups(costs) {
	const out = [];
	for (const bar of costs) {
		const [key, name] = GROUPS[bar.label] ?? ['other', bar.label];
		const found = out.find((group) => group.label === name);
		if (found) found.amount += bar.amount;
		else out.push({ key, label: name, amount: bar.amount });
	}
	return out.sort((a, b) => ORDER.indexOf(a.key) - ORDER.indexOf(b.key));
}
