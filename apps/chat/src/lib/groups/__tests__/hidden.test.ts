import { Role } from '@freedi/shared-types';
import type { NotificationType } from '@freedi/shared-types';
import { describe, expect, it } from 'vitest';
import { goneText, hiddenNoticeId, isHideReason, mayHide, noticeInWords } from '../hidden';

const { admin, member, banned, creator } = Role;
const roles = (group?: Role, community?: Role) => ({ group, community });

describe('who may hide a message', () => {
	it.each([
		['a group admin, a member’s', roles(admin, member), roles(member, member), true],
		['a group admin, of somebody who left', roles(admin), roles(), true],
		['a group admin, another group admin’s', roles(admin), roles(admin), false],
		['a group admin, a community admin’s', roles(creator), roles(member, creator), false],
		['a community admin, a group admin’s', roles(undefined, admin), roles(admin), true],
		['a member', roles(member, member), roles(member), false],
		['a stranger', roles(), roles(member), false],
		['a community admin who is banned in the group', roles(banned, admin), roles(member), false],
	])('%s', (_, me, writer, allowed) => {
		expect(mayHide(me, writer)).toBe(allowed);
	});
});

describe('hidden messages', () => {
	it('says why a message is gone', () => {
		expect(goneText({})).toBeNull();
		expect(goneText({ hiddenAt: 5 })).toBe('This message was hidden by an admin');
		expect(goneText({ deletedAt: 5, hiddenAt: 5 })).toBe('This message was deleted');
	});

	it('takes only the known reasons', () => {
		expect(isHideReason('spam')).toBe(true);
		for (const bad of [null, '', 'toString', 5]) expect(isHideReason(bad)).toBe(false);
	});

	it('puts the writer’s notice in words, and leaves other notices alone', () => {
		const t = (key: string) => `<${key}>`;
		const notice = { notificationId: hiddenNoticeId('w', 'm1'), creatorName: 'Coffee', text: 'Spam' } as NotificationType;
		expect(noticeInWords(notice, t)).toMatchObject({ creatorName: '', parentStatement: '<An admin hid your message>', text: '<Spam>' });
		const other = { ...notice, notificationId: 'w_m1' };
		expect(noticeInWords(other, t)).toBe(other);
	});
});
