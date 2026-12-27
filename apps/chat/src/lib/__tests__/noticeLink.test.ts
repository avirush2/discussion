import { describe, expect, it } from 'vitest';
import { noticeLink } from '../noticeLink';

const MAIN = 'https://main.example';
const link = (targetPath?: string, parentId = '') => noticeLink({ targetPath, parentId }, MAIN);

describe('where a notice leads', () => {
	it('opens the screens of the chat here', () => {
		for (const path of ['/g/g1', '/g/g1/b/m1', '/q/q1', '/c/c1', '/statement/s1?focusId=o1', '/chats']) {
			expect(link(path)).toEqual({ href: path, external: false });
		}
	});

	it('opens the discussion when the notice has no path', () => {
		expect(link(undefined, 'q1')).toEqual({ href: '/q/q1', external: false });
	});

	it('opens points, levels and the inbox in the main app', () => {
		expect(link('/my/engagement')).toEqual({ href: `${MAIN}/my/engagement`, external: true });
		expect(link('/home?view=inbox')).toEqual({ href: `${MAIN}/home?view=inbox`, external: true });
	});

	it('leads nowhere when the app or its address is not known', () => {
		expect(link('/play/session')).toBeNull();
		expect(link('/map')).toBeNull();
		expect(link(undefined, '')).toBeNull();
		expect(noticeLink({ targetPath: '/my/engagement', parentId: '' }, undefined)).toBeNull();
	});

	it('does not follow an address outside the apps', () => {
		expect(link('//evil.example/g/1')).toBeNull();
		expect(link('javascript:alert(1)')).toBeNull();
	});
});
