/**
 * A message that an admin hid. Its text is not in the message any more: whoever
 * may read the group reads the messages straight from the database, so a mark
 * alone would hide nothing. The server keeps the text (`server/messageHide.ts`).
 */
import type { NotificationType, Role, Statement } from '@freedi/shared-types';
import { canManage, isAdminRole } from './model';

/** The field is this app's own, not in Freedi's types. */
type Hideable = Pick<Statement, 'deletedAt'> & { hiddenAt?: number };

export function isHidden(message: Hideable): boolean {
	return Boolean(message.hiddenAt);
}

/** What stands in place of a message that cannot be read any more (a translation key), or null. */
export function goneText(message: Hideable): string | null {
	if (message.deletedAt) return 'This message was deleted';

	return isHidden(message) ? 'This message was hidden by an admin' : null;
}

/** Why a message was hidden: what is stored, and its words (translation keys). */
export const HIDE_REASONS = {
	offensive: 'Offensive or threatening',
	spam: 'Spam',
	private: "Somebody's private information",
	other: 'Another reason',
} as const;

export type HideReason = keyof typeof HIDE_REASONS;

export function isHideReason(value: unknown): value is HideReason {
	return typeof value === 'string' && Object.hasOwn(HIDE_REASONS, value);
}

interface Roles {
	group: Role | undefined | null;
	community: Role | undefined | null;
}

/**
 * Whether `me` may hide the messages of `writer`, and bring them back. A group's
 * admin may not touch what another admin wrote: that is for the community's admins.
 */
export function mayHide(me: Roles, writer: Roles): boolean {
	if (!canManage(me.group, me.community)) return false;

	return isAdminRole(me.community) || !(isAdminRole(writer.group) || isAdminRole(writer.community));
}

const NOTICE_SUFFIX = '_hidden';

/** The notice that tells a writer about it. One for each message. */
export function hiddenNoticeId(writerId: string, messageId: string): string {
	return `${writerId}_${messageId}${NOTICE_SUFFIX}`;
}

/**
 * A notice as I read it. The one about a hidden message is stored without words
 * for who did it, and its reason is a translation key; any other stays as it is.
 */
export function noticeInWords(notice: NotificationType, t: (key: string) => string): NotificationType {
	if (!notice.notificationId.endsWith(NOTICE_SUFFIX)) return notice;

	return {
		...notice,
		creatorName: '',
		parentStatement: t('An admin hid your message'),
		text: t(notice.text),
	};
}
