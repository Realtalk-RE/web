import { cityPhotos } from '#lib/market/photos.js';

const ET = 'America/New_York';
const CT = 'America/Chicago';
const MT = 'America/Denver';
const PT = 'America/Los_Angeles';
const AZ = 'America/Phoenix';
const AK = 'America/Anchorage';
const HI = 'Pacific/Honolulu';
const INDIANA = 'America/Indiana/Indianapolis';
const TORONTO = 'America/Toronto';
const VANCOUVER = 'America/Vancouver';
const EDMONTON = 'America/Edmonton';
const WINNIPEG = 'America/Winnipeg';
const REGINA = 'America/Regina';
const HALIFAX = 'America/Halifax';

const PROVINCES = new Set([
	'ON',
	'QC',
	'BC',
	'AB',
	'MB',
	'SK',
	'NS',
	'NB',
	'PE',
	'NL',
	'YT',
	'NT',
	'NU'
]);

export const coveredPlaces = [
	{
		id: 'phoenix-az',
		code: 'PHX',
		name: 'Phoenix',
		short: 'Phoenix',
		city: 'Phoenix',
		state: 'AZ',
		place: 'Phoenix, AZ',
		timeZone: 'America/Phoenix',
		center: { lat: 33.4484, lon: -112.074 },
		aliases: [],
		parent: null,
		tier: 'primary',
		mentions: [
			'Phoenix',
			'Valley of the Sun',
			'Scottsdale',
			'Tempe',
			'Mesa',
			'Chandler',
			'Arizona'
		],
		photo: {
			id: '1729041534038-fdc1f9cf3d3a',
			credit: 'Nils Huenerfuerst',
			creditUrl: 'https://unsplash.com/@nhuenerfuerst',
			sourceUrl: 'https://unsplash.com/photos/a-view-of-a-city-with-tall-buildings-RcDEbNQsjHU'
		},
		icon: '/design/markets/PHX-icon.svg'
	},
	{
		id: 'austin-tx',
		code: 'AUS',
		name: 'Austin',
		short: 'Austin',
		city: 'Austin',
		state: 'TX',
		place: 'Austin, TX',
		timeZone: 'America/Chicago',
		center: { lat: 30.2672, lon: -97.7431 },
		aliases: [],
		parent: null,
		tier: 'primary',
		mentions: ['Austin', 'Travis County', 'Texas Hill Country'],
		photo: {
			id: '1611005813863-6c1bc3d3908b',
			credit: 'Max Miner',
			creditUrl: 'https://unsplash.com/@mxmnr',
			sourceUrl: 'https://unsplash.com/photos/3qZG-r4jOTw'
		},
		icon: '/design/markets/AUS-icon.svg'
	},
	{
		id: 'dallas-tx',
		code: 'DFW',
		name: 'Dallas–Fort Worth',
		short: 'Dallas',
		city: 'Dallas',
		state: 'TX',
		place: 'Dallas–Fort Worth, TX',
		timeZone: 'America/Chicago',
		center: { lat: 32.7767, lon: -96.797 },
		aliases: ['DAL'],
		parent: null,
		tier: 'primary',
		mentions: ['Dallas', 'Fort Worth', 'DFW', 'Plano', 'Frisco'],
		photo: {
			id: '1631660975301-b2b65e80c98a',
			credit: 'Max Fray',
			creditUrl: 'https://unsplash.com/@thmxfy',
			sourceUrl:
				'https://unsplash.com/photos/a-city-skyline-is-reflected-in-the-still-water-of-a-pond-XrvijafWAH8'
		},
		icon: '/design/markets/DFW-icon.svg'
	},
	{
		id: 'indianapolis-in',
		code: 'IND',
		name: 'Indianapolis',
		short: 'Indy',
		city: 'Indianapolis',
		state: 'IN',
		place: 'Indianapolis, IN',
		timeZone: 'America/Indiana/Indianapolis',
		center: { lat: 39.7684, lon: -86.1581 },
		aliases: [],
		parent: null,
		tier: 'primary',
		mentions: ['Indianapolis', 'Indiana', 'Indy'],
		photo: {
			id: '1745097752885-217f4c9f0cf4',
			credit: 'Troy Allen',
			creditUrl: 'https://unsplash.com/@tisfortroy',
			sourceUrl:
				'https://unsplash.com/photos/indianapolis-skyline-at-dusk-with-a-waterway-SSkx6BhKumo'
		},
		icon: '/design/markets/IND-icon.svg'
	},
	{
		id: 'las-vegas-nv',
		code: 'LAS',
		name: 'Las Vegas',
		short: 'Vegas',
		city: 'Las Vegas',
		state: 'NV',
		place: 'Las Vegas, NV',
		timeZone: 'America/Los_Angeles',
		center: { lat: 36.1699, lon: -115.1398 },
		aliases: [],
		parent: null,
		tier: 'primary',
		mentions: ['Las Vegas', 'Henderson', 'Clark County', 'Nevada'],
		photo: {
			id: '1723585126886-f31a77294a43',
			credit: 'Meg von Haartman',
			creditUrl: 'https://unsplash.com/@traveleroohlala',
			sourceUrl: 'https://unsplash.com/photos/a-night-view-of-the-las-vegas-strip-K2LItTZ5x08'
		},
		icon: '/design/markets/LAS-icon.svg'
	}
].map((place) => ({ ...place, country: 'United States', covered: true }));

const rows = [
	['birmingham-al', 'BHM', 'Birmingham', 'AL', 33.5186, -86.8104, CT, 'primary', null],
	['huntsville-al', 'HSV', 'Huntsville', 'AL', 34.7304, -86.5861, CT, 'primary', null],
	['montgomery-al', 'MGM', 'Montgomery', 'AL', 32.3668, -86.3, CT, 'secondary', 'birmingham-al'],
	['mobile-al', 'MOB', 'Mobile', 'AL', 30.6954, -88.0399, CT, 'secondary', 'pensacola-fl'],
	['anchorage-ak', 'ANC', 'Anchorage', 'AK', 61.2181, -149.9003, AK, 'secondary', null],
	['tucson-az', 'TUS', 'Tucson', 'AZ', 32.2226, -110.9747, AZ, 'primary', null],
	['little-rock-ar', 'LIT', 'Little Rock', 'AR', 34.7465, -92.2896, CT, 'primary', null],
	['fayetteville-ar', 'XNA', 'Fayetteville', 'AR', 36.0822, -94.1719, CT, 'primary', null],
	['los-angeles-ca', 'LAX', 'Los Angeles', 'CA', 34.0522, -118.2437, PT, 'primary', null],
	['san-diego-ca', 'SAN', 'San Diego', 'CA', 32.7157, -117.1611, PT, 'primary', null],
	['san-francisco-ca', 'SFO', 'San Francisco', 'CA', 37.7749, -122.4194, PT, 'primary', null],
	['san-jose-ca', 'SJC', 'San Jose', 'CA', 37.3382, -121.8863, PT, 'primary', null],
	['sacramento-ca', 'SMF', 'Sacramento', 'CA', 38.5816, -121.4944, PT, 'primary', null],
	['fresno-ca', 'FAT', 'Fresno', 'CA', 36.7378, -119.7871, PT, 'primary', null],
	['riverside-ca', 'RIV', 'Riverside', 'CA', 33.9806, -117.3755, PT, 'primary', null],
	['bakersfield-ca', 'BFL', 'Bakersfield', 'CA', 35.3733, -119.0187, PT, 'primary', null],
	['denver-co', 'DEN', 'Denver', 'CO', 39.7392, -104.9903, MT, 'primary', null],
	['colorado-springs-co', 'COS', 'Colorado Springs', 'CO', 38.8339, -104.8214, MT, 'primary', null],
	['hartford-ct', 'BDL', 'Hartford', 'CT', 41.7658, -72.6734, ET, 'primary', null],
	['new-haven-ct', 'HVN', 'New Haven', 'CT', 41.3083, -72.9279, ET, 'primary', null],
	['ilg', 'ILG', 'Wilmington', 'DE', 39.7447, -75.5484, ET, null, null],
	['washington-dc', 'DCA', 'Washington', 'DC', 38.9072, -77.0369, ET, 'primary', null],
	['miami-fl', 'MIA', 'Miami', 'FL', 25.7617, -80.1918, ET, 'primary', null],
	['orlando-fl', 'MCO', 'Orlando', 'FL', 28.5383, -81.3792, ET, 'primary', null],
	['tampa-fl', 'TPA', 'Tampa', 'FL', 27.9506, -82.4572, ET, 'primary', null],
	['jacksonville-fl', 'JAX', 'Jacksonville', 'FL', 30.3322, -81.6557, ET, 'primary', null],
	['cape-coral-fl', 'RSW', 'Cape Coral', 'FL', 26.5629, -81.9495, ET, 'primary', null],
	[
		'tallahassee-fl',
		'TLH',
		'Tallahassee',
		'FL',
		30.4383,
		-84.2807,
		ET,
		'secondary',
		'jacksonville-fl'
	],
	['atlanta-ga', 'ATL', 'Atlanta', 'GA', 33.749, -84.388, ET, 'primary', null],
	['savannah-ga', 'SAV', 'Savannah', 'GA', 32.0809, -81.0912, ET, 'secondary', 'charleston-sc'],
	['augusta-ga', 'AGS', 'Augusta', 'GA', 33.4735, -82.0105, ET, 'primary', null],
	['honolulu-hi', 'HNL', 'Honolulu', 'HI', 21.3069, -157.8583, HI, 'primary', null],
	['boise-id', 'BOI', 'Boise', 'ID', 43.615, -116.2023, 'America/Boise', 'primary', null],
	['chicago-il', 'CHI', 'Chicago', 'IL', 41.8781, -87.6298, CT, 'primary', null],
	['springfield-il', 'SPI', 'Springfield', 'IL', 39.7817, -89.6501, CT, 'secondary', 'st-louis-mo'],
	['rockford-il', 'RFD', 'Rockford', 'IL', 42.2711, -89.094, CT, 'secondary', 'madison-wi'],
	[
		'fort-wayne-in',
		'FWA',
		'Fort Wayne',
		'IN',
		41.0793,
		-85.1394,
		INDIANA,
		'secondary',
		'toledo-oh'
	],
	['evansville-in', 'EVV', 'Evansville', 'IN', 37.9716, -87.5711, CT, 'secondary', 'louisville-ky'],
	['des-moines-ia', 'DSM', 'Des Moines', 'IA', 41.5868, -93.625, CT, 'primary', null],
	[
		'cedar-rapids-ia',
		'CID',
		'Cedar Rapids',
		'IA',
		41.9779,
		-91.6656,
		CT,
		'secondary',
		'des-moines-ia'
	],
	['wichita-ks', 'ICT', 'Wichita', 'KS', 37.6872, -97.3301, CT, 'primary', null],
	['louisville-ky', 'SDF', 'Louisville', 'KY', 38.2527, -85.7585, ET, 'primary', null],
	['lexington-ky', 'LEX', 'Lexington', 'KY', 38.0406, -84.5037, ET, 'primary', null],
	['new-orleans-la', 'MSY', 'New Orleans', 'LA', 29.9511, -90.0715, CT, 'primary', null],
	['baton-rouge-la', 'BTR', 'Baton Rouge', 'LA', 30.4515, -91.1871, CT, 'primary', null],
	[
		'shreveport-la',
		'SHV',
		'Shreveport',
		'LA',
		32.5252,
		-93.7502,
		CT,
		'secondary',
		'little-rock-ar'
	],
	['portland-me', 'PWM', 'Portland', 'ME', 43.6591, -70.2568, ET, 'primary', null],
	['baltimore-md', 'BWI', 'Baltimore', 'MD', 39.2904, -76.6122, ET, 'primary', null],
	['boston-ma', 'BOS', 'Boston', 'MA', 42.3601, -71.0589, ET, 'primary', null],
	['worcester-ma', 'ORH', 'Worcester', 'MA', 42.2626, -71.8023, ET, 'primary', null],
	['detroit-mi', 'DTW', 'Detroit', 'MI', 42.3314, -83.0458, ET, 'primary', null],
	['grand-rapids-mi', 'GRR', 'Grand Rapids', 'MI', 42.9634, -85.6681, ET, 'primary', null],
	['lansing-mi', 'LAN', 'Lansing', 'MI', 42.7325, -84.5555, ET, 'secondary', 'grand-rapids-mi'],
	['minneapolis-mn', 'MSP', 'Minneapolis', 'MN', 44.9778, -93.265, CT, 'primary', null],
	['jackson-ms', 'JAN', 'Jackson', 'MS', 32.2988, -90.1848, CT, 'primary', null],
	['gulfport-ms', 'GPT', 'Gulfport', 'MS', 30.3674, -89.0928, CT, 'secondary', 'new-orleans-la'],
	['kansas-city-mo', 'MCI', 'Kansas City', 'MO', 39.0997, -94.5786, CT, 'primary', null],
	['st-louis-mo', 'STL', 'St. Louis', 'MO', 38.627, -90.1994, CT, 'primary', null],
	['springfield-mo', 'SGF', 'Springfield', 'MO', 37.209, -93.2923, CT, 'primary', null],
	['billings-mt', 'BIL', 'Billings', 'MT', 45.7833, -108.5007, MT, 'secondary', null],
	['omaha-ne', 'OMA', 'Omaha', 'NE', 41.2565, -95.9345, CT, 'primary', null],
	['lincoln-ne', 'LNK', 'Lincoln', 'NE', 40.8136, -96.7026, CT, 'secondary', 'omaha-ne'],
	['reno-nv', 'RNO', 'Reno', 'NV', 39.5296, -119.8138, PT, 'primary', null],
	['manchester-nh', 'MHT', 'Manchester', 'NH', 42.9956, -71.4548, ET, 'secondary', 'worcester-ma'],
	['ewr', 'EWR', 'Newark', 'NJ', 40.7357, -74.1724, ET, null, null],
	['albuquerque-nm', 'ABQ', 'Albuquerque', 'NM', 35.0844, -106.6504, MT, 'primary', null],
	['new-york-ny', 'NYC', 'New York City', 'NY', 40.7128, -74.006, ET, 'primary', null],
	['buffalo-ny', 'BUF', 'Buffalo', 'NY', 42.8864, -78.8784, ET, 'primary', null],
	['rochester-ny', 'ROC', 'Rochester', 'NY', 43.1566, -77.6088, ET, 'primary', null],
	['albany-ny', 'ALB', 'Albany', 'NY', 42.6526, -73.7562, ET, 'primary', null],
	['syracuse-ny', 'SYR', 'Syracuse', 'NY', 43.0481, -76.1474, ET, 'primary', null],
	['charlotte-nc', 'CLT', 'Charlotte', 'NC', 35.2271, -80.8431, ET, 'primary', null],
	['raleigh-nc', 'RDU', 'Raleigh', 'NC', 35.7796, -78.6382, ET, 'primary', null],
	['greensboro-nc', 'GSO', 'Greensboro', 'NC', 36.0726, -79.792, ET, 'primary', null],
	['wilmington-nc', 'ILM', 'Wilmington', 'NC', 34.2257, -77.9447, ET, 'secondary', 'raleigh-nc'],
	['fargo-nd', 'FAR', 'Fargo', 'ND', 46.8772, -96.7898, CT, 'secondary', null],
	['columbus-oh', 'CMH', 'Columbus', 'OH', 39.9612, -82.9988, ET, 'primary', null],
	['cleveland-oh', 'CLE', 'Cleveland', 'OH', 41.4993, -81.6944, ET, 'primary', null],
	['cincinnati-oh', 'CVG', 'Cincinnati', 'OH', 39.1031, -84.512, ET, 'primary', null],
	['toledo-oh', 'TOL', 'Toledo', 'OH', 41.6528, -83.5379, ET, 'primary', null],
	['dayton-oh', 'DAY', 'Dayton', 'OH', 39.7589, -84.1916, ET, 'primary', null],
	['oklahoma-city-ok', 'OKC', 'Oklahoma City', 'OK', 35.4676, -97.5164, CT, 'primary', null],
	['tulsa-ok', 'TUL', 'Tulsa', 'OK', 36.154, -95.9928, CT, 'primary', null],
	['portland-or', 'PDX', 'Portland', 'OR', 45.5152, -122.6784, PT, 'primary', null],
	['eugene-or', 'EUG', 'Eugene', 'OR', 44.0521, -123.0868, PT, 'secondary', 'portland-or'],
	['philadelphia-pa', 'PHL', 'Philadelphia', 'PA', 39.9526, -75.1652, ET, 'primary', null],
	['pittsburgh-pa', 'PIT', 'Pittsburgh', 'PA', 40.4406, -79.9959, ET, 'primary', null],
	['allentown-pa', 'ABE', 'Allentown', 'PA', 40.6084, -75.4902, ET, 'primary', null],
	['harrisburg-pa', 'MDT', 'Harrisburg', 'PA', 40.2732, -76.8867, ET, 'primary', null],
	['providence-ri', 'PVD', 'Providence', 'RI', 41.824, -71.4128, ET, 'primary', null],
	['charleston-sc', 'CHS', 'Charleston', 'SC', 32.7765, -79.9311, ET, 'primary', null],
	['columbia-sc', 'CAE', 'Columbia', 'SC', 34.0007, -81.0348, ET, 'primary', null],
	['greenville-sc', 'GSP', 'Greenville', 'SC', 34.8526, -82.394, ET, 'primary', null],
	['sioux-falls-sd', 'FSD', 'Sioux Falls', 'SD', 43.5446, -96.7311, CT, 'secondary', 'omaha-ne'],
	['nashville-tn', 'BNA', 'Nashville', 'TN', 36.1627, -86.7816, CT, 'primary', null],
	['memphis-tn', 'MEM', 'Memphis', 'TN', 35.1495, -90.049, CT, 'primary', null],
	['knoxville-tn', 'TYS', 'Knoxville', 'TN', 35.9606, -83.9207, ET, 'primary', null],
	['chattanooga-tn', 'CHA', 'Chattanooga', 'TN', 35.0456, -85.3097, ET, 'primary', null],
	['houston-tx', 'HOU', 'Houston', 'TX', 29.7604, -95.3698, CT, 'primary', null],
	['san-antonio-tx', 'SAT', 'San Antonio', 'TX', 29.4241, -98.4936, CT, 'primary', null],
	['el-paso-tx', 'ELP', 'El Paso', 'TX', 31.7619, -106.485, MT, 'primary', null],
	['mcallen-tx', 'MFE', 'McAllen', 'TX', 26.2034, -98.23, CT, 'primary', null],
	[
		'corpus-christi-tx',
		'CRP',
		'Corpus Christi',
		'TX',
		27.8006,
		-97.3964,
		CT,
		'secondary',
		'mcallen-tx'
	],
	['lubbock-tx', 'LBB', 'Lubbock', 'TX', 33.5779, -101.8552, CT, 'secondary', null],
	['salt-lake-city-ut', 'SLC', 'Salt Lake City', 'UT', 40.7608, -111.891, MT, 'primary', null],
	['burlington-vt', 'BTV', 'Burlington', 'VT', 44.4759, -73.2121, ET, 'secondary', 'albany-ny'],
	['virginia-beach-va', 'ORF', 'Virginia Beach', 'VA', 36.8529, -75.978, ET, 'primary', null],
	['richmond-va', 'RIC', 'Richmond', 'VA', 37.5407, -77.436, ET, 'primary', null],
	['seattle-wa', 'SEA', 'Seattle', 'WA', 47.6062, -122.3321, PT, 'primary', null],
	['spokane-wa', 'GEG', 'Spokane', 'WA', 47.6588, -117.426, PT, 'primary', null],
	['tiw', 'TIW', 'Tacoma', 'WA', 47.2529, -122.4443, PT, null, null],
	['charleston-wv', 'CRW', 'Charleston', 'WV', 38.3498, -81.6326, ET, 'secondary', 'columbus-oh'],
	['milwaukee-wi', 'MKE', 'Milwaukee', 'WI', 43.0389, -87.9065, CT, 'primary', null],
	['madison-wi', 'MSN', 'Madison', 'WI', 43.0731, -89.4012, CT, 'primary', null],
	['cheyenne-wy', 'CYS', 'Cheyenne', 'WY', 41.14, -104.8202, MT, 'secondary', 'denver-co'],
	['yyz', 'YYZ', 'Toronto', 'ON', 43.6532, -79.3832, TORONTO, null, null],
	['yow', 'YOW', 'Ottawa', 'ON', 45.4215, -75.6972, TORONTO, null, null],
	['yhm', 'YHM', 'Hamilton', 'ON', 43.2557, -79.8711, TORONTO, null, null],
	['ykf', 'YKF', 'Kitchener', 'ON', 43.4516, -80.4925, TORONTO, null, null],
	['yxu', 'YXU', 'London', 'ON', 42.9849, -81.2453, TORONTO, null, null],
	['yqg', 'YQG', 'Windsor', 'ON', 42.3149, -83.0364, TORONTO, null, null],
	['ysb', 'YSB', 'Sudbury', 'ON', 46.4917, -80.993, TORONTO, null, null],
	['yul', 'YUL', 'Montreal', 'QC', 45.5017, -73.5673, TORONTO, null, null],
	['yqb', 'YQB', 'Quebec City', 'QC', 46.8139, -71.208, TORONTO, null, null],
	['yvr', 'YVR', 'Vancouver', 'BC', 49.2827, -123.1207, VANCOUVER, null, null],
	['yyj', 'YYJ', 'Victoria', 'BC', 48.4284, -123.3656, VANCOUVER, null, null],
	['ylw', 'YLW', 'Kelowna', 'BC', 49.888, -119.496, VANCOUVER, null, null],
	['yyc', 'YYC', 'Calgary', 'AB', 51.0447, -114.0719, EDMONTON, null, null],
	['yeg', 'YEG', 'Edmonton', 'AB', 53.5461, -113.4938, EDMONTON, null, null],
	['ywg', 'YWG', 'Winnipeg', 'MB', 49.8951, -97.1384, WINNIPEG, null, null],
	['yxe', 'YXE', 'Saskatoon', 'SK', 52.1332, -106.67, REGINA, null, null],
	['yqr', 'YQR', 'Regina', 'SK', 50.4452, -104.6189, REGINA, null, null],
	['yhz', 'YHZ', 'Halifax', 'NS', 44.6488, -63.5752, HALIFAX, null, null],
	['yqm', 'YQM', 'Moncton', 'NB', 46.0878, -64.7782, 'America/Moncton', null, null],
	['yfc', 'YFC', 'Fredericton', 'NB', 45.9636, -66.6431, HALIFAX, null, null],
	['yyg', 'YYG', 'Charlottetown', 'PE', 46.2382, -63.1311, HALIFAX, null, null],
	['yyt', 'YYT', "St. John's", 'NL', 47.5615, -52.7126, 'America/St_Johns', null, null],
	['yxy', 'YXY', 'Whitehorse', 'YT', 60.7212, -135.0568, 'America/Whitehorse', null, null],
	['yzf', 'YZF', 'Yellowknife', 'NT', 62.454, -114.3718, 'America/Yellowknife', null, null],
	['yfb', 'YFB', 'Iqaluit', 'NU', 63.7467, -68.517, 'America/Iqaluit', null, null]
];

export const otherPlaces = rows.map(
	([id, code, name, state, lat, lon, timeZone, tier, parent]) => ({
		id,
		code,
		name,
		short: name,
		city: name,
		state,
		country: PROVINCES.has(state) ? 'Canada' : 'United States',
		place: `${name}, ${state}`,
		timeZone,
		center: { lat, lon },
		aliases: [],
		parent,
		tier,
		mentions: [name],
		photo: cityPhotos[code] ?? null,
		icon: null,
		covered: false
	})
);

export const places = [...coveredPlaces, ...otherPlaces];

const index = new Map();
for (const place of places) {
	for (const key of [place.id, place.code, ...place.aliases]) index.set(key.toLowerCase(), place);
}

export function placeFor(key) {
	return (
		index.get(
			String(key ?? '')
				.trim()
				.toLowerCase()
		) ?? null
	);
}
