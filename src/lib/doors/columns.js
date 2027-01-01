import { cleanHeading } from './read.js';

export const COLUMN_NAMES = {
	address: 'Address',
	city: 'City and state',
	state: 'State',
	zip: 'ZIP code',
	use: 'Asset type',
	value: 'Value today',
	paid: 'Purchase price',
	boughtOn: 'Purchase date',
	down: 'Down payment',
	rehab: 'Rehab',
	misc: 'Misc (closing costs, etc.)',
	credit: 'Closing costs credited back',
	rent: 'Rent',
	tax: 'Property tax',
	insurance: 'Insurance cost',
	repairs: 'Repairs',
	vacancy: 'Vacancy',
	hoa: 'HOA',
	utilities: 'Utilities',
	other: 'Other costs',
	balance: 'Loan balance',
	rate: 'Interest rate',
	payment: 'Loan payment',
	escrow: 'Payment includes taxes and insurance',
	loanType: 'Loan type',
	servicer: 'Loan servicer',
	balance2: 'Second loan balance',
	rate2: 'Second loan rate',
	payment2: 'Second loan payment',
	servicer2: 'Second loan servicer',
	leaseEnds: 'Lease renews',
	insuranceEnds: 'Insurance renews',
	company: 'Property manager company',
	management: 'Manager’s fee',
	managerName: 'Manager’s name',
	managerPhone: 'Manager’s phone',
	managerEmail: 'Manager’s email',
	managerEnds: 'PM agreement renews'
};

export const PRIVATE = 'private';
export const WORKED_OUT = 'calc';
export const ADDED_UP = ['misc', 'utilities', 'other', 'repairs'];
export const DATE_KEYS = ['boughtOn', 'leaseEnds', 'insuranceEnds', 'managerEnds'];
export const PERCENT_KEYS = ['management', 'repairs', 'vacancy'];
export const LOAN_KEYS = ['balance', 'rate', 'payment', 'servicer', 'loanType', 'escrow'];
export const MANAGER_KEYS = {
	company: 'company',
	managerName: 'name',
	managerPhone: 'phone',
	managerEmail: 'email'
};
export const baseKey = (key) => key.replace(/2$/, '');
export const isSecondLoan = (key) => key.endsWith('2');

const PRIVATE_HEADING =
	/pass ?(word|code|wd|phrase)|\bpwd?\b|\bpin\b|log ?in|log ?on|sign ?in|user ?(name|id)|^user$|\bssn\b|social sec|security (question|answer|code)|\b(2fa|mfa|otp)\b|two factor|authenticat|\bacc(oun)?t\b|routing|card (number|no)|(loan|policy|mortgage) (number|num|no|id)\b/;
const WORKED_OUT_HEADING =
	/equity|cash ?flow|\broi\b|\broe\b|cap rate|cash on cash|\bcoc\b|\bltv\b|\bnoi\b|return on|net (income|profit)|total expenses?|^expenses?$|appreciation/;

const RULES = [
	['managerEmail', /e ?mail/],
	['managerPhone', /phone|\bcell\b|mobile/],
	['managerEnds', /(\bpm\b|manag|mgmt).*(renew|expir|end|agreement|contract|date)/],
	['use', /(asset|rental|investment) ?type|^(rental )?strategy$/],
	['insuranceEnds', /(insur|policy).*(renew|expir|due|end|date)/],
	[
		'',
		/lease.*(start|begin)|assess|orig|insur.*(company|carrier|agent|provider)|due (date|day)|payment date|mailing|tenant|property type|bed|bath|sq ?f|square/
	],
	['leaseEnds', /lease/],
	[
		'boughtOn',
		/(purchase|bought|acqui\w*|clos\w*) ?(date|on)\b|date (of )?(purchase|bought|acqui|clos)|^(purchased|bought|acquired|closed)$/
	],
	['credit', /(closing|seller|lender|agent).*(credit|concession)|credited|^credits?$/],
	['misc', /closing cost|\bmisc|furnish|furniture|holding/],
	['down', /\bdown\b/],
	['rehab', /rehab|renovat|remodel|\breno\b|improvement/],
	['repairs', /repair|maint|cap ?ex|capital exp/],
	['vacancy', /vacan/],
	['management', /(manag\w*|mgmt|\bpm\b).*(fee|%|percent|pct|cost)|^(management|mgmt)$/],
	[
		'company',
		/(manag\w*|mgmt|\bpm\b).*(company|\bco\b|firm)|managed by|^(pm|property management)$/
	],
	['managerName', /(manag\w*|\bpm\b).*(name|contact)|^(property )?manager$|^contact( name)?$/],
	['loanType', /(loan|mortgage) ?(type|term|product)/],
	['rate', /interest|\brate\b|\bapr\b/],
	['escrow', /escrow|includes? tax/],
	['payment', /payment|\bpm?ymt\b|\bpmt\b|\bpiti\b|p ?& ?i\b|principal (and|&) int|debt service/],
	['servicer', /servicer|serviced|lender|\bbank\b|mortgage (company|co)\b|loan company/],
	[
		'balance',
		/balance|\bow(ed|e|ing)\b|pay ?off|(loan|mortgage) amount|\bdebt\b|^(loan|mortgage|heloc|principal)$/
	],
	['tax', /\btax/],
	['insurance', /insur|hazard|\bhoi\b/],
	['hoa', /\bhoa\b|association/],
	['utilities', /utilit|electric|\bwater\b|\bgas\b|trash|sewer|internet/],
	[
		'paid',
		/(purchase|buy|bought|acquisition|contract|paid).*(price|cost|for)|^(purchase|paid|price|you paid)$|cost basis/
	],
	['value', /value|worth|zestimate|\barv\b|\bfmv\b/],
	['rent', /\brents?\b|rental income|(monthly|gross) income/],
	['zip', /\bzip|postal/],
	['address', /address|street|^(property|house|home|location)( name)?$/],
	['city', /city|\btown\b/],
	['state', /^(state|st)$/],
	['other', /^other/]
];
const HAS_SECOND = ['balance', 'rate', 'payment', 'servicer'];
const SECOND_LOAN = /\b(2nd|second|heloc)\b|(loan|mortgage) 2\b/;

export function columnFor(heading) {
	const name = cleanHeading(heading);
	if (!name) return '';
	if (PRIVATE_HEADING.test(name)) return PRIVATE;
	if (WORKED_OUT_HEADING.test(name)) return WORKED_OUT;
	const key = RULES.find(([, pattern]) => pattern.test(name))?.[0] ?? '';
	return HAS_SECOND.includes(key) && SECOND_LOAN.test(name) ? `${key}2` : key;
}

export const isHouseColumn = (key) => !!key && key !== PRIVATE && key !== WORKED_OUT;

export const TEMPLATE_COLUMNS = [
	'Address',
	'City',
	'State',
	'ZIP',
	'Asset type',
	'Value today',
	'Purchase price',
	'Purchase date',
	'Down payment',
	'Rehab',
	'Misc closing costs',
	'Closing costs credited back',
	'Monthly rent',
	'Property tax per year',
	'Insurance per year',
	'Repairs %',
	'Vacancy %',
	'HOA per month',
	'Utilities per month',
	'Loan servicer',
	'Loan type',
	'Loan balance',
	'Interest rate',
	'Loan payment',
	'Payment includes taxes and insurance',
	'Lease renews',
	'Insurance renews',
	'Property management company',
	'Management fee %',
	'PM agreement renews'
];
