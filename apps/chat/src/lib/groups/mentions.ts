/**
 * Tagging a person with @ in a group or a branch. The text keeps the name as it
 * was written ("@Dana Levi"); `Statement.mentions` says who that is.
 */
import type { NotificationType } from '@freedi/shared-types';
import { linksIn } from '$lib/chat/links';

export interface Mention {
	uid: string;
	name: string;
}

export const MAX_MENTIONS = 20;
const MAX_QUERY_LENGTH = 40;
const MAX_MATCHES = 6;

const WORD = /[\p{L}\p{M}\p{N}_]/u;
/** In dana@mail.com the @ tags nobody. A Hebrew prefix before it (ל@דנה) is fine. */
const IN_ADDRESS = /[A-Za-z0-9_.+-]/;

const startsTag = (text: string, at: number): boolean => text[at] === '@' && !IN_ADDRESS.test(text[at - 1] ?? '');

/** Whether a place in the text is inside a web address: https://medium.com/@dana tags nobody. */
function linkCheck(text: string): (at: number) => boolean {
	const links: [from: number, to: number][] = [];
	let from = 0;
	for (const part of linksIn(text)) {
		const to = from + (part.type === 'link' ? part.label : part.text).length;
		if (part.type === 'link') links.push([from, to]);
		from = to;
	}

	return (at) => links.some(([start, end]) => at >= start && at < end);
}

/** Names are compared without regard to capital letters: "@dana levi" is Dana Levi. */
const sameName = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();

/** The text in pieces; the tagged names, with their @, are pieces of their own. */
export function splitMentions(text: string, names: string[]): { text: string; tagged: boolean }[] {
	// The longest first: "@Dana Levi" is not "@Dana" and a word.
	const known = names.filter(Boolean).sort((a, b) => b.length - a.length);
	const pieces: { text: string; tagged: boolean }[] = [];
	const inLink = linkCheck(text);
	let last = 0;

	for (let at = text.indexOf('@'); at !== -1; at = text.indexOf('@', at + 1)) {
		if (at < last || !startsTag(text, at) || inLink(at)) continue;
		const name = known.find((n) => {
			const next = text.codePointAt(at + 1 + n.length);

			return sameName(text.slice(at + 1, at + 1 + n.length), n) && (next === undefined || !WORD.test(String.fromCodePoint(next)));
		});
		if (!name) continue;
		if (at > last) pieces.push({ text: text.slice(last, at), tagged: false });
		last = at + 1 + name.length;
		pieces.push({ text: text.slice(at, last), tagged: true });
	}
	if (last < text.length) pieces.push({ text: text.slice(last), tagged: false });

	return pieces;
}

/**
 * Whom the text tags. `meant` are people somebody chose, the likeliest first: a
 * name that stands there twice can mean two of them. A name that means none of
 * them is one of `others`, and always the same one: nobody said it is two people.
 */
export function mentionedIn(text: string, meant: Mention[], others: Mention[] = []): Mention[] {
	const tags = splitMentions(text, [...meant, ...others].map((p) => p.name))
		.filter((piece) => piece.tagged)
		.map((piece) => piece.text.slice(1));
	const found: Mention[] = [];

	for (const person of meant) {
		const same = found.filter((m) => sameName(m.name, person.name));
		const places = tags.filter((tag) => sameName(tag, person.name)).length;
		if (same.length < places && !same.some((m) => m.uid === person.uid)) found.push(person);
	}
	for (const tag of tags) {
		if (found.some((m) => sameName(m.name, tag))) continue;
		const other = others.find((m) => m.name === tag) ?? others.find((m) => sameName(m.name, tag));
		if (other) found.push(other);
	}

	return found.slice(0, MAX_MENTIONS);
}

/** The name being typed after an @, up to the caret. */
export function mentionQuery(text: string, caret: number): { start: number; query: string } | null {
	const start = text.lastIndexOf('@', caret - 1);
	if (caret < 1 || start === -1 || !startsTag(text, start) || linkCheck(text)(start)) return null;
	const query = text.slice(start + 1, caret);

	return query.length > MAX_QUERY_LENGTH || /^\s|\n/.test(query) ? null : { start, query };
}

/** People with a first, middle or last name that starts with what was typed. */
export function matchPeople<T extends { displayName: string }>(people: T[], query: string): T[] {
	const typed = query.toLowerCase();

	return people
		.filter(({ displayName }) => {
			const name = displayName.toLowerCase();

			return name.startsWith(typed) || name.includes(` ${typed}`);
		})
		.slice(0, MAX_MATCHES);
}

/** The `mentions` field of the message form. The server checks every person in it. */
export function parseMentions(value: unknown): Mention[] {
	try {
		const list: unknown = JSON.parse(String(value ?? '[]'));
		if (!Array.isArray(list)) return [];

		return list
			.filter((m): m is Mention => typeof m?.uid === 'string' && m.uid !== '' && typeof m.name === 'string')
			.slice(0, MAX_MENTIONS);
	} catch {
		return [];
	}
}

const NOTICE_SUFFIX = '_mention';
const LATE_NOTICE_SUFFIX = `_edit${NOTICE_SUFFIX}`;

/**
 * Freedi's functions write a notice for every group message, at `<uid>_<message>`.
 * A tag has one of its own beside it, so neither overwrites the other.
 * `late`: an edit added the tag to a message that this person had read already.
 */
export function mentionNoticeId(uid: string, messageId: string, late = false): string {
	return `${uid}_${messageId}${late ? LATE_NOTICE_SUFFIX : NOTICE_SUFFIX}`;
}

export function isMentionNotice(notice: Pick<NotificationType, 'notificationId'>): boolean {
	return notice.notificationId.endsWith(NOTICE_SUFFIX);
}

/** A tag in a message that no unread count includes any more. */
export function isLateMentionNotice(notice: Pick<NotificationType, 'notificationId'>): boolean {
	return notice.notificationId.endsWith(LATE_NOTICE_SUFFIX);
}
