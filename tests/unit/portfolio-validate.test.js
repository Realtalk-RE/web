import test from 'node:test';
import assert from 'node:assert/strict';
import { hasErrors, validateDraft } from '../../src/lib/portfolio/validate.js';

const today = new Date('2026-11-18T12:00:00Z');
const blank = {
	name: '',
	address: '',
	city: '',
	units: '1',
	purchased_on: '',
	monthly_rent: '',
	monthly_mortgage: '',
	monthly_expenses: '',
	purchase_price: '',
	current_value: '',
	loan_balance: ''
};
const valid = () => ({ ...blank, name: 'Mesa ranch', city: 'Mesa' });
const errorsFor = (changes) => validateDraft({ ...valid(), ...changes }, today);

test('a minimal draft with name and city is valid', () => {
	assert.equal(hasErrors(validateDraft(valid(), today)), false);
});

test('name and city are required', () => {
	const errors = validateDraft(blank, today);
	assert.equal(errors.name, 'Name is required.');
	assert.equal(errors.city, 'City is required.');
});

test('whitespace-only name counts as empty', () => {
	assert.equal(errorsFor({ name: '   ' }).name, 'Name is required.');
});

test('name over 80 characters is rejected', () => {
	assert.match(errorsFor({ name: 'a'.repeat(81) }).name, /80 characters/);
});

test('address over 200 characters is rejected', () => {
	assert.match(errorsFor({ address: 'a'.repeat(201) }).address, /200 characters/);
});

test('emoji count as one character each', () => {
	assert.equal(errorsFor({ name: '🏠'.repeat(80) }).name, undefined);
});

test('money fields reject letters', () => {
	assert.match(errorsFor({ monthly_rent: 'abc' }).monthly_rent, /dollar amount/);
});

test('money fields reject negative amounts', () => {
	assert.match(errorsFor({ monthly_mortgage: '-5' }).monthly_mortgage, /dollar amount/);
});

test('money fields accept dollar signs and commas', () => {
	assert.equal(errorsFor({ purchase_price: '$380,000' }).purchase_price, undefined);
});

test('monthly amounts over ten million are rejected', () => {
	assert.match(errorsFor({ monthly_rent: '10000001' }).monthly_rent, /more than \$10,000,000/);
});

test('monthly costs use the table’s name for them', () => {
	assert.match(errorsFor({ monthly_expenses: 'x' }).monthly_expenses, /^Other costs must be/);
});

test('price over one billion is rejected', () => {
	assert.match(errorsFor({ purchase_price: '1000000001' }).purchase_price, /1,000,000,000/);
});

test('doors must be a whole number', () => {
	assert.equal(errorsFor({ units: '1.5' }).units, 'Doors must be a whole number.');
});

test('fewer than one door is rejected', () => {
	assert.equal(errorsFor({ units: '0' }).units, 'Doors must be at least 1.');
});

test('more than 1,000 doors are rejected', () => {
	assert.match(errorsFor({ units: '1001' }).units, /1,000/);
});

test('purchase date must look like a date', () => {
	assert.equal(errorsFor({ purchased_on: '3/12/24' }).purchased_on, 'Use a date like 2024-03-12.');
});

test('purchase date must exist', () => {
	assert.equal(errorsFor({ purchased_on: '2024-02-30' }).purchased_on, 'That date doesn’t exist.');
});

test('purchase date cannot be in the future', () => {
	assert.match(errorsFor({ purchased_on: '2027-01-01' }).purchased_on, /future/);
});

test('today is an allowed purchase date', () => {
	assert.equal(errorsFor({ purchased_on: '2026-11-18' }).purchased_on, undefined);
});
