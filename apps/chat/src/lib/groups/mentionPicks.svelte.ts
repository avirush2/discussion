/**
 * Whom I chose from the @ list for the text that is in the box now. Two people
 * can have one name, and only the choice says which of them is meant, so it must
 * not outlive its text: the next message may mean the other one.
 */
import { mentionedIn, type Mention } from './mentions';

export class MentionPicks {
	/** The latest first: a name that stands in the text once means the last one chosen. */
	#chosen = $state<Mention[]>([]);
	/** The text as the box itself last changed it. Any other text was put there by the page. */
	#text = '';
	/** The last text that the page took out, for a message that could not be sent and comes back. */
	#before: { text: string; chosen: Mention[] } = { text: '', chosen: [] };

	/** I typed. */
	typed(text: string) {
		this.#text = text;
	}

	/** I chose this person, which made the text `text`. Whoever has no place left in it is not meant any more. */
	choose(person: Mention, text: string) {
		this.#chosen = mentionedIn(text, [person, ...this.#chosen]);
		this.#text = text;
	}

	/**
	 * The box holds `text` now. True when the page put it there (sent, an edit
	 * started or ended): the choices made for the text before it are over.
	 */
	replacedBy(text: string, editing: boolean): boolean {
		if (text === this.#text) return false;
		const { text: earlier, chosen } = this.#before;
		if (this.#text) this.#before = { text: this.#text, chosen: this.#chosen };
		this.#chosen = !editing && text !== '' && text === earlier ? chosen : [];
		this.#text = text;

		return true;
	}

	/**
	 * Whom the text tags: my choice first, then whom the message I edit tagged
	 * already, then any member of that name. A draft can move with me to another
	 * group, where a choice from the first group means nobody.
	 */
	taggedIn(text: string, members: Mention[], stored: Mention[] = []): Mention[] {
		const here = this.#chosen.filter(({ uid }) => members.some((m) => m.uid === uid));

		return mentionedIn(text, [...here, ...stored], members);
	}
}
