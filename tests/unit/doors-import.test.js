import test from 'node:test';
import assert from 'node:assert/strict';
import {
	hasBasics,
	isReady,
	missingFrom,
	moveColumn,
	openFile,
	pickUnit
} from '../../src/lib/doors/importer.js';
import { readMoney, readMonth } from '../../src/lib/doors/read.js';
import { houseFrom } from '../../src/lib/doors/record.js';
import {
	changeCell,
	isTotalRow,
	keepSheet,
	linkRows,
	showCell,
	showTotal
} from '../../src/lib/doors/sheet.js';
import { PRIVATE } from '../../src/lib/doors/columns.js';

const FILE = `My rentals,,,,,,,,,,,,,,
Property Address,City,State,Zip,Purchase Price,Purchase Date,Current Value,Monthly Rent,Property Tax,Insurance,Lender,Loan Balance,Interest Rate,Monthly Payment,Lease End,Property Manager,Login,Password,Roof Replaced,Notes
18 Sample Oak Ln,Mesa,AZ,85201,"$285,000",3/14/2019,"$410,000","$2,350","$1,680","$1,540",Example Bank,"$198,400",3.875%,"$1,340",5/31/2027,Self,secretname,secretword,2017,Fence shared with neighbor
402 Placeholder Ave,Tampa,FL,33602,"$312,000",8/2/2021,,"$2,600","$3,100",,Sample Servicing,"$241,000",3.25%,"$1,358",tbd,Demo Property Co.,secretname,secretword,2021,Tenant wants to renew
77 Test Creek Rd,Tulsa,OK,74105,"$118,000",11/20/2016,"$176,000",,"$1,150","$1,900",Paid off,0,,,10/31/2027,Self,secretname,secretword,2012,"Long-term tenant, rent is low"
9 Mock Harbor Dr,Phoenix,AZ,85004,,6/9/2022,"$455,000","$2,900","$2,210","$1,720",Example Bank,"$366,000",,"$2,480",,,secretname,secretword,New in 2022,
Total,,,,"$715,000",,"$1,041,000","$7,850",,,,"$805,400",,,,,,
`;

const open = (text, houses) => {
	const { session, error } = openFile(text, 'rentals.csv', houses);
	assert.equal(error, undefined);
	return session;
};

test('money, months and shorthand are read the way people write them', () => {
	assert.equal(readMoney('$1,500/mo'), 1500);
	assert.equal(readMoney('410k'), 410000);
	assert.equal(readMoney('about 5'), null);
	assert.equal(readMonth('3/14/2019'), '03/2019');
	assert.equal(readMonth('May 31, 2027'), '05/2027');
	assert.equal(readMonth('13/2027'), null);
});

test('a real looking spreadsheet turns into houses, and totals and titles are skipped', () => {
	const session = open(FILE);
	assert.equal(session.list.length, 4);
	assert.equal(session.passed, 1);
	const [mesa, tampa, tulsa, phoenix] = session.list;
	assert.equal(mesa.draft.city, 'Mesa, AZ');
	assert.equal(mesa.draft.balance, undefined);
	assert.equal(mesa.draft.loans[0].balance, '198400');
	assert.equal(mesa.draft.loans[0].rate, '3.875');
	assert.equal(mesa.draft.managedBy, 'me');
	assert.equal(tulsa.draft.hasLoan, 'no');
	assert.equal(tampa.draft.company, 'Demo Property Co.');
	assert.ok(missingFrom(tampa).includes('value today'));
	assert.equal(tampa.said.leaseEnds, 'tbd');
	assert.equal(hasBasics(phoenix), false);
	assert.equal(isReady(mesa), false);
});

test('logins and passwords never leave the file', () => {
	const session = open(FILE);
	assert.equal(session.columns.filter((key) => key === PRIVATE).length, 2);
	assert.equal(JSON.stringify(session).includes('secret'), false);
	const sheet = keepSheet(session);
	assert.equal(sheet.head.includes('Password'), false);
	assert.equal(sheet.hidPrivate, true);
	assert.equal(JSON.stringify(sheet).includes('secret'), false);
});

test('a file with no names we know is refused', () => {
	assert.match(openFile('a,b\n1,2\n', 'x.csv').error, /column names/);
});

test('two loans on two rows with the same address become one house', () => {
	const session = open(
		'Address,City,State,Loan Balance,Rent\n1 Oak St,Mesa,AZ,"$100,000",2000\n1 Oak St,Mesa,AZ,"$50,000",\n'
	);
	assert.equal(session.list.length, 1);
	assert.deepEqual(
		session.list[0].draft.loans.map((loan) => loan.balance),
		['100000', '50000']
	);
});

test('a house already in My doors is left alone', () => {
	const session = open(FILE, [{ address: '18 Sample Oak Ln', city: 'Mesa, AZ' }]);
	assert.deepEqual(
		session.list.map((found) => found.duplicate),
		[true, false, false, false]
	);
});

test('a tax column with no period can be switched to per month', () => {
	const session = open(FILE);
	assert.deepEqual(session.vague, ['tax', 'insurance']);
	assert.equal(session.list[0].draft.tax, '1680');
	assert.equal(pickUnit(session, 'tax', 'month').list[0].draft.tax, String(1680 * 12));
});

test('a column can be matched by hand', () => {
	const session = open(FILE);
	const at = session.head.indexOf('Roof Replaced');
	const next = moveColumn(session, at, 'hoa');
	assert.equal(next.list[0].draft.hoa, '2017');
});

function linked() {
	const session = open(FILE);
	const [found] = session.list;
	const house = { ...houseFrom(found.draft), id: 'h1' };
	return { house, sheet: linkRows(keepSheet(session), found, 'h1') };
}

test('the original display starts out exactly like the file', () => {
	const { sheet, house } = linked();
	sheet.head.forEach((_, c) => assert.equal(showCell(sheet, 0, c, house).text, sheet.was[0][c]));
});

test('a change in Real Talk shows in the original display, in the file’s own style', () => {
	const { sheet, house } = linked();
	const at = (name) => sheet.head.indexOf(name);
	const changed = {
		...house,
		rent: 2500,
		loans: [{ ...house.loans[0], rate: 4.5 }]
	};
	assert.equal(showCell(sheet, 0, at('Monthly Rent'), changed).text, '$2,500');
	assert.equal(showCell(sheet, 0, at('Interest Rate'), changed).text, '4.5%');
	assert.equal(isTotalRow(sheet, 4), true);
	const total = showTotal(sheet, 4, at('Monthly Rent'), (r) => (r === 0 ? changed : null));
	assert.equal(total, '$8,000');
});

test('a change in the original display updates the house', () => {
	const { sheet, house } = linked();
	const at = (name) => sheet.head.indexOf(name);
	const rent = changeCell(sheet, 0, at('Monthly Rent'), '2600', house);
	assert.equal(rent.error, '');
	assert.equal(rent.house.rent, 2600);
	assert.equal(house.rent, 2350);
	assert.equal(showCell(rent.sheet, 0, at('Monthly Rent'), rent.house).text, '$2,600');
	const manager = changeCell(sheet, 0, at('Property Manager'), 'Demo Property Co.', house);
	assert.equal(manager.house.managedBy, 'company');
	assert.match(changeCell(sheet, 0, at('Interest Rate'), 'low', house).error, /percent/);
	assert.match(changeCell(sheet, 0, at('Current Value'), '', house).error, /blank/);
});
