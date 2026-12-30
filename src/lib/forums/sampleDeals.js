import { cardCalculation } from '#lib/vault/dealCard.js';

const PHOTO_WIDTH = 900;
const MONTHLY_COST_SHARE = 0.0075;

const PHOTOS = {
	brickDuplex: '1430285561322-7808604715df',
	whiteCottage: '1480074568708-e7b720bb3f09',
	porchBungalow: '1572120360610-d971b9d7767c',
	stoneChimney: '1583608205776-bfd35f0d9f83',
	newBuild: '1592595896551-12b371d546d5',
	brickGables: '1598228723793-52759bba239c',
	garageRow: '1605146769289-440113cc3d00',
	stoneTwoCar: '1605276374104-dee2a0ed3cd6',
	craftsman: '1625602812206-5ec545ca1231',
	redTwoStory: '1628624747186-a941c476b7ef',
	wrapPorch: '1570129477492-45c003edd2be'
};

export const housePhoto = (name) =>
	`https://images.unsplash.com/photo-${PHOTOS[name]}?auto=format&fit=crop&q=70&w=${PHOTO_WIDTH}`;

export const SAMPLE_HOMES = [
	{
		photo: 'porchBungalow',
		alt: 'White bungalow with a wide front porch',
		specs: '3 bd · 1 ba · 1,280 sqft',
		price: 189000,
		rent: 1650
	},
	{
		photo: 'redTwoStory',
		alt: 'Red two-story house with white trim',
		specs: '4 bd · 3 ba · 2,150 sqft',
		price: 349000,
		rent: 2550
	},
	{
		photo: 'garageRow',
		alt: 'Newer one-story house with a one-car garage',
		specs: '3 bd · 2 ba · 1,450 sqft',
		price: 265000,
		rent: 2100
	},
	{
		photo: 'brickDuplex',
		alt: 'Brick duplex with two front doors',
		specs: '4 bd · 2 ba · 1,900 sqft',
		price: 298000,
		rent: 2700
	},
	{
		photo: 'craftsman',
		alt: 'Craftsman house with a covered porch',
		specs: '3 bd · 2 ba · 1,620 sqft',
		price: 239000,
		rent: 1950
	},
	{
		photo: 'brickGables',
		alt: 'Brick house with tall gables and a wide lawn',
		specs: '4 bd · 3 ba · 2,400 sqft',
		price: 385000,
		rent: 2650
	},
	{
		photo: 'whiteCottage',
		alt: 'White cottage with a picket fence',
		specs: '2 bd · 1 ba · 980 sqft',
		price: 159000,
		rent: 1375
	},
	{
		photo: 'stoneTwoCar',
		alt: 'Stone house with a two-car garage',
		specs: '4 bd · 2 ba · 2,100 sqft',
		price: 412000,
		rent: 2800
	},
	{
		photo: 'newBuild',
		alt: 'Brick and stucco house in a new neighborhood',
		specs: '3 bd · 2 ba · 1,740 sqft',
		price: 289000,
		rent: 2250
	}
];

export const SAMPLE_DEALS = [
	{
		calculator: 'cash-flow',
		photo: 'craftsman',
		body: 'Example rental in {city}. Every cost is on the receipt. Would you buy it at this price?',
		values: {
			sqft: 1420,
			beds: 3,
			homeBaths: 2,
			price: 185000,
			down: 25,
			rate: 6.75,
			term: 30,
			rent: 1850,
			tax: 170,
			ins: 110,
			vacancy: 5,
			maintenance: 5,
			capex: 5
		}
	},
	{
		calculator: 'brrrr',
		photo: 'porchBungalow',
		body: 'Example BRRRR in {city}. Buy it, fix it, rent it, then refinance. See how much cash stays in.',
		values: {
			sqft: 1280,
			beds: 3,
			homeBaths: 1,
			price: 118000,
			rehab: 42000,
			flipDown: 10,
			flipRate: 11,
			points: 2,
			arv: 225000,
			months: 6,
			ltv: 75,
			refiRate: 7.25,
			rent: 2250,
			tax: 160,
			ins: 105,
			vacancy: 5,
			maintenance: 5,
			capex: 5
		}
	},
	{
		calculator: 'flip',
		photo: 'whiteCottage',
		body: 'Example flip in {city}. The receipt shows the loan, the rehab and the costs to sell. Is the profit worth six months?',
		values: {
			sqft: 1150,
			beds: 3,
			homeBaths: 2,
			price: 172000,
			rehab: 48000,
			flipDown: 10,
			flipRate: 11,
			points: 2,
			arv: 298000,
			months: 6,
			sellClosing: 20860
		}
	},
	{
		calculator: 'short-term',
		photo: 'stoneChimney',
		body: 'Example short-term rental in {city}. What happens to this one if occupancy slips?',
		values: {
			sqft: 1680,
			beds: 3,
			homeBaths: 2,
			price: 335000,
			down: 25,
			rate: 7,
			term: 30,
			adr: 215,
			occ: 64,
			strOpex: 1250,
			manage: 'self',
			strFurnish: 24000,
			maintenance: 5,
			capex: 5
		}
	},
	{
		calculator: 'house-hack',
		body: 'Example house hack in {city}. Live on one side and rent the other. What would you check first?',
		values: {
			sqft: 1900,
			beds: 4,
			homeBaths: 2,
			price: 310000,
			down: 3.5,
			rate: 6.75,
			term: 30,
			pmi: 140,
			rent: 1650,
			tax: 260,
			ins: 130
		}
	},
	{
		calculator: 'dscr',
		body: 'Example DSCR loan in {city}. The lender looks at the rent, not your pay stub. Does this one pass?',
		values: {
			sqft: 1740,
			beds: 3,
			homeBaths: 2,
			price: 240000,
			down: 25,
			rate: 7.5,
			term: 30,
			rent: 2150,
			tax: 190,
			ins: 115
		}
	},
	{
		calculator: 'cash-flow',
		photo: 'redTwoStory',
		body: 'Example of a pretty house with ugly numbers in {city}. What price would make it work?',
		values: {
			sqft: 2150,
			beds: 4,
			homeBaths: 3,
			price: 365000,
			down: 20,
			rate: 6.75,
			term: 30,
			rent: 2450,
			tax: 340,
			ins: 150,
			vacancy: 5,
			maintenance: 5,
			capex: 5
		}
	}
];

export function sampleHome(home, date) {
	const costs = Math.round(home.price * MONTHLY_COST_SHARE);
	return {
		image: housePhoto(home.photo),
		imageAlt: home.alt,
		price: home.price,
		specs: home.specs,
		rent: home.rent,
		costs,
		cashFlow: home.rent - costs,
		caption: 'Example deal. Stock photo, sample numbers.',
		date
	};
}

const RECEIPT_ONLY = ['house-hack', 'dscr'];
export const SAMPLE_CARDS = SAMPLE_DEALS.filter((deal) => !RECEIPT_ONLY.includes(deal.calculator));

export const sampleReceipt = (deal) => cardCalculation(deal.calculator, deal.values);

export const sampleDealCard = (deal, city) =>
	cardCalculation(deal.calculator, deal.values, `Example deal in ${city}`, housePhoto(deal.photo));
