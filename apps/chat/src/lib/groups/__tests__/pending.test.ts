import type { Statement } from '@freedi/shared-types';
import { describe, expect, it } from 'vitest';
import { parseNewId, pendingMessage } from '../pending';

const GROUP = { statementId: 'g1' } as Statement;

describe('the id of a message I send', () => {
	it('is new for each message, and one the server takes as it is', () => {
		const [a, b] = ['a', 'b'].map((text) => pendingMessage(GROUP, text, 'me', null, []).statementId);
		expect(a).not.toBe(b);
		expect(parseNewId(a)).toBe(a);
	});

	it('is not taken when it could name something else', () => {
		for (const id of [null, '', 'short', 'a/b/c/d/e/f/g/h/i/j/', 'abc--announcements-and-more', '..................--']) {
			expect(parseNewId(id)).toBeUndefined();
		}
	});
});
