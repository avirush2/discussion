import { describe, expect, it } from 'vitest';
import { Announced } from '../announced';

describe('Announced', () => {
	it('gives one pop-up to a message that tags me, whichever copy comes first', () => {
		const announced = new Announced();
		expect(announced.has('m1', 100)).toBe(false);
		announced.add('m1', 100);
		expect(announced.has('m1')).toBe(true);
		expect(announced.has('m1', 100)).toBe(true);
		expect(announced.has('m2')).toBe(false);
	});

	it('lets a tag through that an edit added later, once', () => {
		const announced = new Announced();
		announced.add('m1', 100);
		expect(announced.has('m1', 200)).toBe(false);
		announced.add('m1', 200);
		expect(announced.has('m1', 200)).toBe(true);
	});
});
