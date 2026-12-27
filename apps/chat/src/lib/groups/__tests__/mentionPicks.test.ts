import { beforeEach, describe, expect, it } from 'vitest';
import { MentionPicks } from '../mentionPicks.svelte';
import { mentionedIn } from '../mentions';

const FIRST = { uid: 'dana1', name: 'Dana' };
const SECOND = { uid: 'dana2', name: 'Dana' };
const MEMBERS = [FIRST, SECOND];

describe('MentionPicks', () => {
	let picks: MentionPicks;
	const meant = (text: string, stored?: typeof MEMBERS, members = MEMBERS) =>
		mentionedIn(text, picks.candidates(members, stored)).map((m) => m.uid);

	beforeEach(() => {
		picks = new MentionPicks();
		picks.typed('@Da');
		picks.choose(SECOND, '@Dana ');
	});

	it('means the one I chose, also while I go on typing', () => {
		picks.typed('@Dana hi');
		expect(picks.replacedBy('@Dana hi', false)).toBe(false);
		expect(meant('@Dana hi')).toEqual(['dana2']);
	});

	it('forgets the choice once the message is sent', () => {
		expect(picks.replacedBy('', false)).toBe(true);
		picks.typed('@Dana again');
		expect(meant('@Dana again')).toEqual(['dana1']);
	});

	it('leaves the tag of a message I edit as it was, until I choose somebody else', () => {
		picks.replacedBy('', false);
		picks.replacedBy('@Dana ', true);
		expect(meant('@Dana ', [FIRST])).toEqual(['dana1']);
		picks.choose(SECOND, '@Dana ');
		expect(meant('@Dana ', [FIRST])).toEqual(['dana2']);
	});

	it('knows the choice again when a message that was not sent comes back', () => {
		picks.replacedBy('', false);
		expect(picks.replacedBy('@Dana ', false)).toBe(true);
		expect(meant('@Dana ')).toEqual(['dana2']);
	});

	it('does not take a choice along to a group that person is not in', () => {
		expect(meant('@Dana ', undefined, [FIRST])).toEqual(['dana1']);
	});
});
