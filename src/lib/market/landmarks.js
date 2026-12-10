const LANDMARK_BY_CODE = {
	PHX: 'cactus', AUS: 'note', DFW: 'hat', IND: 'car', LAS: 'dice',
	BHM: 'skyline', HSV: 'rocket', MGM: 'dome', MOB: 'anchor',
	ANC: 'mountain', TUS: 'cactus', LIT: 'bridge', XNA: 'pine',
	LAX: 'palm', SAN: 'wave', SFO: 'bridge', SJC: 'sun', SMF: 'dome', FAT: 'wheat', RIV: 'sun', BFL: 'derrick',
	DEN: 'mountain', COS: 'mountain', BDL: 'skyline', HVN: 'castle', ILG: 'anchor', DCA: 'obelisk',
	MIA: 'palm', MCO: 'wheel', TPA: 'sun', JAX: 'anchor', RSW: 'wave', TLH: 'dome',
	ATL: 'peach', SAV: 'lighthouse', AGS: 'pine', HNL: 'wave', BOI: 'pine',
	CHI: 'skyline', SPI: 'dome', RFD: 'wheat', FWA: 'car', EVV: 'wave',
	DSM: 'wheat', CID: 'wheat', ICT: 'wheat', SDF: 'horseshoe', LEX: 'horseshoe',
	MSY: 'note', BTR: 'dome', SHV: 'dice', PWM: 'lighthouse', BWI: 'anchor',
	BOS: 'dome', ORH: 'snowflake', DTW: 'car', GRR: 'pine', LAN: 'dome', MSP: 'snowflake',
	JAN: 'note', GPT: 'wave', MCI: 'star', STL: 'arch', SGF: 'hat',
	BIL: 'mountain', OMA: 'wheat', LNK: 'dome', RNO: 'dice', MHT: 'mountain',
	EWR: 'bridge', ABQ: 'balloon', NYC: 'liberty', BUF: 'snowflake', ROC: 'tower', ALB: 'dome', SYR: 'snowflake',
	CLT: 'skyline', RDU: 'rocket', GSO: 'pine', ILM: 'wave', FAR: 'wheat',
	CMH: 'dome', CLE: 'note', CVG: 'bridge', TOL: 'sun', DAY: 'rocket',
	OKC: 'derrick', TUL: 'derrick', PDX: 'pine', EUG: 'pine',
	PHL: 'bell', PIT: 'bridge', ABE: 'skyline', MDT: 'dome', PVD: 'anchor',
	CHS: 'anchor', CAE: 'dome', GSP: 'peach', FSD: 'wheat',
	BNA: 'note', MEM: 'note', TYS: 'mountain', CHA: 'mountain',
	HOU: 'rocket', SAT: 'castle', ELP: 'cactus', MFE: 'sun', CRP: 'wave', LBB: 'hat',
	SLC: 'mountain', BTV: 'pine', ORF: 'anchor', RIC: 'dome',
	SEA: 'needle', GEG: 'pine', TIW: 'mountain', CRW: 'dome', MKE: 'cheese', MSN: 'cheese', CYS: 'hat',
	YYZ: 'tower', YOW: 'castle', YHM: 'leaf', YKF: 'leaf', YXU: 'leaf', YQG: 'car', YSB: 'mountain',
	YUL: 'wheel', YQB: 'castle', YVR: 'mountain', YYJ: 'dome', YLW: 'sun',
	YYC: 'hat', YEG: 'snowflake', YWG: 'wheat', YXE: 'wheat', YQR: 'wheat',
	YHZ: 'anchor', YQM: 'wave', YFC: 'dome', YYG: 'lighthouse', YYT: 'lighthouse',
	YXY: 'mountain', YZF: 'snowflake', YFB: 'snowflake'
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
