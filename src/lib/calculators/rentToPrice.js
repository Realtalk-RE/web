const num = (v) => (v === '' || v == null ? 0 : Number(v) || 0);

const TARGET = 1;

function figures(values) {
	const price = num(values.price);
	const rent = num(values.rent);
	const ratio = price ? (rent / price) * 100 : 0;
	const needed = price * (TARGET / 100);
	return { price, rent, ratio, needed, gap: rent - needed };
}

export const rentToPriceCalculator = {
	id: 'test',
	name: 'Rent-to-price',
	note: 'The 1% rule',
	pitch: 'Monthly rent as a share of the price. Many investors look for 1% or more.',
	icon: 'percent',
	title: 'Your rental',
	source: 'Monthly rent as a share of the purchase price, checked against the 1% rule.',
	steps: [
		{
			key: 'price',
			label: 'Purchase price',
			hint: 'The listed price.',
			question: 'What’s the price?',
			prefix: '$',
			suffix: '',
			placeholder: '250,000'
		},
		{
			key: 'rent',
			label: 'Rent',
			hint: 'What similar homes nearby rent for.',
			question: 'What will it rent for each month?',
			prefix: '$',
			suffix: '/mo',
			placeholder: '2,400'
		}
	],
	fields: [
		{ label: 'The price', note: 'What you pay', keys: ['price'] },
		{ label: 'Money in', note: 'Per month', keys: ['rent'] }
	],
	run(values) {
		const f = figures(values);
		return {
			label:
				f.ratio >= TARGET
					? 'Rent-to-price — passes the 1% rule'
					: 'Rent-to-price — under the 1% rule',
			value: Math.floor(f.ratio * 10 + 1e-9) / 10,
			format: 'percent',
			per: '',
			up: f.ratio >= TARGET,
			note: 'No estimates',
			rows: [
				{ label: 'Rent', amount: f.rent, lead: true },
				{ label: 'Rent the 1% rule needs', amount: f.needed }
			]
		};
	},
	receipt(values) {
		const f = figures(values);
		return {
			groups: [
				{
					label: 'The price',
					lines: [
						{ label: 'Price', amount: f.price, kind: 'plain', needs: ['price'], estimated: false }
					]
				},
				{
					label: 'Money in',
					lines: [{ label: 'Rent', amount: f.rent, kind: 'in', needs: ['rent'], estimated: false }]
				}
			],
			totalNote: 'monthly rent ÷ the price',
			ratios: [
				{ label: 'Rent the 1% rule needs', value: f.needed, format: 'money', up: false },
				{
					label: f.gap >= 0 ? 'Above the target' : 'Short of the target',
					value: Math.abs(f.gap),
					format: 'money',
					up: f.gap >= 0
				}
			]
		};
	}
};
