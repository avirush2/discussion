import { afterEach, describe, expect, it, vi } from 'vitest';
import { fitHeight } from '../fitHeight';

/** Like a real box: its text is measured as no less than the height the box has. */
function boxWith(textHeight: number, height = '') {
	const style = { height };

	return {
		style,
		get scrollHeight() {
			return Math.max(textHeight, parseInt(style.height) || 0);
		},
	} as unknown as HTMLTextAreaElement;
}

describe('fitHeight', () => {
	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('grows with the text and shrinks again when the browser does not', () => {
		vi.stubGlobal('CSS', { supports: () => false });
		const grown = boxWith(89);
		fitHeight(grown);
		expect(grown.style.height).toBe('89px');
		const emptied = boxWith(46, '89px');
		fitHeight(emptied);
		expect(emptied.style.height).toBe('46px');
	});

	it('leaves the box to a browser that does it by itself', () => {
		vi.stubGlobal('CSS', { supports: () => true });
		const box = boxWith(89);
		fitHeight(box);
		expect(box.style.height).toBe('');
	});
});
