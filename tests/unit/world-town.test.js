import test from 'node:test';
import assert from 'node:assert/strict';
import { districtSlots } from '../../src/lib/world/layout.js';
import {
	MARKET_METRICS,
	metricColor,
	metricPosition,
	metricText
} from '../../src/lib/world/layers.js';
import { nextBirdGap, noteFrequency, notesFor } from '../../src/lib/world/sound.js';

test('one district keeps the old frame size', () => {
	const { slots, halfUnits } = districtSlots(1, 120, 24);
	assert.deepEqual(slots, [{ x: 0, z: 0 }]);
	assert.equal(halfUnits, 60);
});

test('districts sit in a centered grid with a gap between them', () => {
	const { slots, halfUnits } = districtSlots(3, 120, 24);
	assert.equal(slots.length, 3);
	assert.equal(halfUnits, (2 * 120 + 24) / 2);
	assert.deepEqual(slots[2], { x: 0, z: 72 });
	for (const slot of slots) {
		assert.ok(Math.abs(slot.x) + 60 <= halfUnits);
		assert.ok(Math.abs(slot.z) + 60 <= halfUnits);
	}
});

test('no two districts overlap', () => {
	const { slots } = districtSlots(5, 120, 24);
	for (let i = 0; i < slots.length; i++) {
		for (let j = i + 1; j < slots.length; j++) {
			const apart = Math.max(Math.abs(slots[i].x - slots[j].x), Math.abs(slots[i].z - slots[j].z));
			assert.ok(apart >= 144);
		}
	}
});

test('market metrics rank a value between 0 and 1 and skip missing data', () => {
	const growth = MARKET_METRICS.find((m) => m.id === 'rent_growth_1y');
	assert.equal(metricPosition(growth, -2), 0);
	assert.equal(metricPosition(growth, 8), 1);
	assert.equal(metricPosition(growth, 50), 1);
	assert.equal(metricPosition(growth, undefined), null);
	assert.match(metricColor(growth, 3), /^#[0-9a-f]{6}$/);
	assert.equal(metricColor(growth, null), null);
	assert.equal(metricText(growth, 3.456), '+3.5%');
	assert.equal(metricText(growth, -1), '−1.0%');
	const price = MARKET_METRICS.find((m) => m.id === 'median_price');
	assert.equal(metricText(price, 412500), '$412,500');
});

test('sound notes are tuned from A4 and bird gaps stay in range', () => {
	assert.equal(noteFrequency(0), 440);
	assert.equal(noteFrequency(12), 880);
	assert.equal(notesFor('multifamily').length, 2);
	assert.deepEqual(notesFor('unknown'), notesFor('house'));
	assert.equal(
		nextBirdGap(() => 0),
		3.5
	);
	assert.equal(
		nextBirdGap(() => 1),
		9
	);
});
