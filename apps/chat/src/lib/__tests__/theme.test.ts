import { readFileSync } from 'node:fs';
import { get } from 'svelte/store';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const html = readFileSync(new URL('../../app.html', import.meta.url), 'utf8');
const headScript = /<script>([\s\S]*?)<\/script>/.exec(html)?.[1] ?? '';

describe('look of the app', () => {
	let stored: Map<string, string>;
	let attributes: Map<string, string>;
	let style: { fontSize: string };
	let look: typeof import('../theme');

	function freshPage() {
		attributes = new Map();
		style = { fontSize: '' };
		vi.stubGlobal('document', {
			documentElement: { style, setAttribute: (k: string, v: string) => attributes.set(k, v) },
		});
	}

	beforeEach(async () => {
		vi.resetModules();
		stored = new Map();
		vi.stubGlobal('localStorage', {
			getItem: (key: string) => stored.get(key) ?? null,
			setItem: (key: string, value: string) => stored.set(key, value),
		});
		freshPage();
		look = await import('../theme');
	});
	afterEach(() => vi.unstubAllGlobals());

	it('opens light, in normal contrast, at the normal size', () => {
		look.initTheme();
		expect(attributes.get('data-theme')).toBe('light');
		expect(attributes.get('data-contrast')).toBe('normal');
		expect(style.fontSize).toBe('');
	});

	it('remembers the three choices', () => {
		look.setTheme('dark');
		look.setHighContrast(true);
		look.setTextSize(125);
		freshPage();
		look.initTheme();
		expect(attributes.get('data-theme')).toBe('dark');
		expect(attributes.get('data-contrast')).toBe('high');
		expect(style.fontSize).toBe('125%');
	});

	it('ignores a stored size that is not offered', () => {
		stored.set('chat.textSize', '900');
		look.initTheme();
		expect(get(look.textSize)).toBe(100);
	});

	it('stops at both ends of the sizes', () => {
		expect(look.nextTextSize(100, 1)).toBe(110);
		expect(look.nextTextSize(90, -1)).toBeUndefined();
		expect(look.nextTextSize(150, 1)).toBeUndefined();
	});

	it('still works when storage is blocked', () => {
		vi.stubGlobal('localStorage', undefined);
		look.initTheme();
		look.setTextSize(150);
		expect(style.fontSize).toBe('150%');
	});

	it('shows the same look before the first paint (script in app.html)', () => {
		look.setTheme('dark');
		look.setHighContrast(true);
		for (const size of look.TEXT_SIZES) {
			look.setTextSize(size);
			const expected = style.fontSize;
			freshPage();
			new Function(headScript)();
			expect(attributes.get('data-theme')).toBe('dark');
			expect(attributes.get('data-contrast')).toBe('high');
			expect(style.fontSize).toBe(expected);
		}
	});
});
