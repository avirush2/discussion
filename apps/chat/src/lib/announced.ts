/**
 * What already had its pop-up. One message can arrive twice, as a message and as
 * a notice that it tags me: one pop-up is enough. Unless the tag came later, when
 * the message was edited: that is news again.
 */
export class Announced {
	/** When the news was made that I was told of, by message. */
	#told = new Map<string, number>();

	/** `at`: when a tag in this message was made. */
	has(messageId: string, at = 0): boolean {
		const told = this.#told.get(messageId);

		return told !== undefined && told >= at;
	}

	add(messageId: string, at = 0) {
		this.#told.set(messageId, Math.max(at, this.#told.get(messageId) ?? 0));
	}
}
