const LANDMARK_BY_CODE = {
	PHX: 'cactus', AUS: 'guitar', DFW: 'reunion', IND: 'flag', LAS: 'dice', BHM: 'anvil',
	HSV: 'rocket', MGM: 'bus', MOB: 'mask', ANC: 'sled', TUS: 'telescope', LIT: 'diamond',
	XNA: 'cart', LAX: 'palm', SAN: 'wave', SFO: 'bridge', SJC: 'chip', SMF: 'pan',
	FAT: 'grape', RIV: 'orange', BFL: 'pumpjack', DEN: 'mountain', COS: 'chapel', BDL: 'umbrella',
	HVN: 'castle', ILG: 'flask', DCA: 'obelisk', MIA: 'lifeguard', MCO: 'wheel', TPA: 'ship',
	JAX: 'pier', RSW: 'shell', TLH: 'oak', ATL: 'peach', SAV: 'fountain', AGS: 'golf',
	HNL: 'volcano', BOI: 'potato', CHI: 'skyline', SPI: 'stovepipe', RFD: 'screw', FWA: 'fort',
	EVV: 'riverboat', DSM: 'corn', CID: 'bowl', ICT: 'plane', SDF: 'bat', LEX: 'horseshoe',
	MSY: 'trumpet', BTR: 'deco', SHV: 'token', PWM: 'lighthouse', BWI: 'crab', BOS: 'teapot',
	ORH: 'smiley', DTW: 'car', GRR: 'chair', LAN: 'spartan', MSP: 'spoon', JAN: 'magnolia',
	GPT: 'shrimp', MCI: 'bbq', STL: 'arch', SGF: 'fish', BIL: 'boot', OMA: 'steak',
	LNK: 'football', RNO: 'slot', MHT: 'factory', EWR: 'bulb', ABQ: 'balloon', NYC: 'liberty',
	BUF: 'wing', ROC: 'camera', ALB: 'egg', SYR: 'snowflake', CLT: 'crown', RDU: 'acorn',
	GSO: 'spool', ILM: 'turtle', FAR: 'tractor', CMH: 'buckeye', CLE: 'chandelier', CVG: 'pig',
	TOL: 'jeep', DAY: 'biplane', OKC: 'derrick', TUL: 'route66', PDX: 'pine', EUG: 'shoe',
	PHL: 'bell', PIT: 'incline', ABE: 'crayon', MDT: 'kiss', PVD: 'flame', CHS: 'pineapple',
	CAE: 'crescent', GSP: 'tire', FSD: 'falls', BNA: 'note', MEM: 'pyramid', TYS: 'sunsphere',
	CHA: 'train', HOU: 'star', SAT: 'alamo', ELP: 'pepper', MFE: 'butterfly', CRP: 'kite',
	LBB: 'glasses', SLC: 'beehive', BTV: 'cone', ORF: 'anchor', RIC: 'cannon', SEA: 'needle',
	GEG: 'pavilion', TIW: 'dome', CRW: 'pickaxe', MKE: 'beer', MSN: 'cheese', CYS: 'lasso',
	YYZ: 'tower', YOW: 'clocktower', YHM: 'ibeam', YKF: 'pretzel', YXU: 'leaf', YQG: 'gear',
	YSB: 'nickel', YUL: 'biosphere', YQB: 'fleur', YVR: 'sail', YYJ: 'basket', YLW: 'wineglass',
	YYC: 'hat', YEG: 'drop', YWG: 'elevator', YXE: 'berry', YQR: 'wheat', YHZ: 'citadel',
	YQM: 'magnet', YFC: 'canoe', YYG: 'gable', YYT: 'iceberg', YXY: 'cabin', YZF: 'aurora',
	YFB: 'inukshuk'
};

const TONES = ['blue', 'green', 'gold', 'red', 'ink'];
const DEFAULT_LANDMARK = 'skyline';
const HASH_BASE = 31;

function toneIndex(code) {
	let hash = 0;
	for (const ch of code) hash = (hash * HASH_BASE + ch.charCodeAt(0)) >>> 0;
	return hash % TONES.length;
}

export function withLandmark(market) {
	return {
		...market,
		landmark: LANDMARK_BY_CODE[market.code] ?? DEFAULT_LANDMARK,
		tone: TONES[toneIndex(market.code)]
	};
}
