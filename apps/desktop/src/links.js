/** The addresses that go in and out of the app. No Electron here, so it can be tested alone. */

export const SCHEME = 'wizcol-chat';

function parse(address) {
	try {
		return new URL(address);
	} catch {
		return null;
	}
}

/** Whether an address belongs to the chat itself, and so stays in the window. */
export const isChat = (address, chat) => parse(address)?.origin === new URL(chat).origin;

/** Addresses that the system may open. Others, such as `file:`, could start a program. */
export const isSafeOutside = (address) =>
	['http:', 'https:', 'mailto:', 'tel:'].includes(parse(address)?.protocol ?? '');

/** The browser's answer to a sign-in, `wizcol-chat://signin?state=…&idToken=…`; null for anything else. */
export function signInAnswer(address) {
	const url = parse(address);
	if (url?.protocol !== `${SCHEME}:` || url.host !== 'signin') return null;
	const state = url.searchParams.get('state');
	const idToken = url.searchParams.get('idToken');

	return state && idToken ? { state, idToken } : null;
}
