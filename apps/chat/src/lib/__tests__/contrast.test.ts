/** High contrast must keep every text at 7:1 or more (WCAG AAA). */
import { fileURLToPath } from 'node:url';
import { compile } from 'sass';
import { describe, expect, it } from 'vitest';

const { css } = compile(fileURLToPath(new URL('../../styles/tokens.scss', import.meta.url)));

function tokensOf(selector: string): Record<string, string> {
	const start = css.indexOf(`${selector} {`);
	if (start < 0) throw new Error(`No block for ${selector}`);
	const body = css.slice(start, css.indexOf('\n}', start));

	return Object.fromEntries([...body.matchAll(/--([\w-]+): (#[0-9a-f]{6});/g)].map((m) => [m[1], m[2]]));
}

function luminance(hex: string): number {
	const [r, g, b] = [1, 3, 5].map((i) => {
		const c = parseInt(hex.slice(i, i + 2), 16) / 255;

		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});

	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
	const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);

	return (high + 0.05) / (low + 0.05);
}

const SENDERS = Array.from({ length: 8 }, (_, i) => `sender-${i}`);
const TEXTS = ['text-body', 'text-muted', 'accent', 'accent-2', 'chat-unread', 'critique', 'msg-link', 'tick-sent', 'tick-read', ...SENDERS];
const SURFACES = ['bg-page', 'bg-card', 'bg-muted', 'chat-bar', 'chat-wallpaper', 'chat-row-hover', 'chat-row-active', 'msg-me', 'msg-other'];
const FILLS = ['chat-unread', 'accent-dark', 'amber-dark', 'critique'];
const KINDS = ['strengthen', 'critique', 'option', 'question', 'selected'];

const PAIRS = [
	...TEXTS.flatMap((text) => SURFACES.map((surface) => [text, surface])),
	...FILLS.map((fill) => ['text-inverse', fill]),
	...KINDS.map((kind) => [kind, `${kind}-soft`]),
];

describe.each([
	['light', ':root[data-contrast=high]'],
	['dark', ':root[data-contrast=high][data-theme=dark]'],
])('high contrast, %s', (_, selector) => {
	const tokens = tokensOf(selector);

	it('keeps text at 7:1 or more', () => {
		const weak = PAIRS.filter(([a, b]) => !(contrast(tokens[a], tokens[b]) >= 7));
		expect(weak).toEqual([]);
	});
});
