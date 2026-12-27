/**
 * Where a notice leads. The bell lists the notices of all the Freedi apps, and
 * each app writes a path of its own: a new level or badge is at `/my/engagement`,
 * a screen that only the main app has. Opened here it would be a 404. The path
 * decides, not `sourceApp`: points earned in the chat also lead to the main app.
 */
import type { NotificationType } from '@freedi/shared-types';
import { safeRedirectPath } from './safeRedirect';

export interface NoticeLink {
	href: string;
	/** In another app: opens in a new tab, so that the chat stays open. */
	external: boolean;
}

const CHAT_SCREEN = /^\/(?:(?:g|c|q|u|statement|join|invite)\/[^/?#]|(?:chats|communities|questions|settings)(?:[/?#]|$))/;
const MAIN_APP_SCREEN = /^\/(?:my|home)(?:[/?#]|$)/;

/** Null when the screen is in an app whose address is not known here. */
export function noticeLink(
	{ targetPath, parentId }: Pick<NotificationType, 'targetPath' | 'parentId'>,
	mainApp: string | undefined = import.meta.env.VITE_MAIN_APP_URL,
): NoticeLink | null {
	const path = safeRedirectPath(targetPath, parentId ? `/q/${parentId}` : '');
	if (CHAT_SCREEN.test(path)) return { href: path, external: false };
	if (mainApp && MAIN_APP_SCREEN.test(path)) return { href: new URL(path, mainApp).href, external: true };

	return null;
}
