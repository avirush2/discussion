/**
 * The desktop app (`apps/desktop`) shows this same site in a window of its own.
 * Its preload script offers a few things that the site cannot do there by
 * itself. In a browser there is no bridge, and `desktop()` is undefined.
 */
import { writable } from 'svelte/store';

export interface DesktopNotice {
	title: string;
	body: string;
	/** Where a click on it leads: a screen of the chat, or a full address. */
	path?: string;
}

export interface DesktopBridge {
	/**
	 * Google refuses to sign people in inside an app window, so this opens
	 * `/desktop-signin` in the browser. Gives Google's ID token, or null when
	 * nobody finished there. Calling it again meanwhile opens the browser again.
	 */
	signIn(): Promise<string | null>;
	/** Web push does not exist in the desktop app; the system shows these instead. */
	notify(notice: DesktopNotice): void;
	/** The number on the Dock or taskbar icon. */
	setUnread(unread: number): void;
	/** A notification was clicked. Returns an unsubscribe function. */
	onOpen(listener: (path: string) => void): () => void;
}

export const desktop = (): DesktopBridge | undefined =>
	typeof window === 'undefined' ? undefined : (window as Window & { wizcolDesktop?: DesktopBridge }).wizcolDesktop;

/** The person has to finish signing in in the browser. */
export const waitingForBrowser = writable(false);

export async function signInInBrowser(app: DesktopBridge): Promise<string | null> {
	waitingForBrowser.set(true);
	try {
		return await app.signIn();
	} finally {
		waitingForBrowser.set(false);
	}
}

/** Where the browser hands the ID token back to the desktop app. */
export const desktopCallback = (state: string, idToken: string): string =>
	`wizcol-chat://signin?${new URLSearchParams({ state, idToken })}`;
