/**
 * Whom I chose from the @ list for the text that is in the box now. Two people
 * can have one name, and only the choice says which of them is meant, so it must
 * not outlive its text: the next message may mean the other one.
 */
import type { Mention } from './mentions';

export class MentionPicks {
	/** The latest first: of two people with one name, the last one chosen is meant. */
	#chosen = $state<Mention[]>([]);
	/** The text as the box itself last changed it. Any other text was put there by the page. */
	#text = '';
	/** The last text that the page took out, for a message that could not be sent and comes back. */
	#before: { text: string; chosen: Mention[] } = { text: '', chosen: [] };

	/** I typed. */
	typed(text: string) {
		this.#text = text;
	}

	/** I chose this person, which made the text `text`. */
	choose(person: Mention, text: string) {
		this.#chosen = [person, ...this.#chosen.filter((m) => m.name !== person.name)];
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
	 * Everybody a name in the text can mean, the likeliest first: my choice, then
	 * whom the message I edit tagged already, then the members. A draft can move
	 * with me to another group, where a choice from the first group means nobody.
	 */
	candidates(members: Mention[], stored: Mention[] = []): Mention[] {
		const here = this.#chosen.filter(({ uid }) => members.some((m) => m.uid === uid));

		return [...here, ...stored, ...members];
	}
}
