/**
 * How the app looks on this device: light or dark, high contrast, text size.
 * Without a choice the app opens light, in normal contrast, at 100%.
 *
 * A small script in `app.html` reads the same keys before the first paint, so
 * the page does not jump or flash. Change both together.
 */
import { writable } from 'svelte/store';

export type Theme = 'dark' | 'light';

/** Text sizes, in percent of the browser's own size. */
export const TEXT_SIZES = [90, 100, 110, 125, 150] as const;
export type TextSize = (typeof TEXT_SIZES)[number];
const DEFAULT_TEXT_SIZE: TextSize = 100;

const THEME_KEY = 'chat.theme';
const CONTRAST_KEY = 'chat.contrast';
const TEXT_SIZE_KEY = 'chat.textSize';

export const theme = writable<Theme>('light');
export const highContrast = writable(false);
export const textSize = writable<TextSize>(DEFAULT_TEXT_SIZE);

function read(key: string): string | null {
	try {
		return localStorage.getItem(key);
	} catch {
		return null; // Storage is blocked: use the default.
	}
}

function save(key: string, value: string): void {
	try {
		localStorage.setItem(key, value);
	} catch {
		// Storage is blocked: the choice lasts until the page is closed.
	}
}

function showTheme(next: Theme): void {
	theme.set(next);
	document.documentElement.setAttribute('data-theme', next);
}

function showContrast(high: boolean): void {
	highContrast.set(high);
	document.documentElement.setAttribute('data-contrast', high ? 'high' : 'normal');
}

// Every font size in the app is in `rem`, so the root size scales them all.
function showTextSize(next: TextSize): void {
	textSize.set(next);
	document.documentElement.style.fontSize = next === DEFAULT_TEXT_SIZE ? '' : `${next}%`;
}

export function setTheme(next: Theme): void {
	showTheme(next);
	save(THEME_KEY, next);
}

export function setHighContrast(high: boolean): void {
	showContrast(high);
	save(CONTRAST_KEY, high ? 'high' : 'normal');
}

export function setTextSize(next: TextSize): void {
	showTextSize(next);
	save(TEXT_SIZE_KEY, String(next));
}

/** The next size up (1) or down (-1); undefined at the end of the range. */
export function nextTextSize(current: TextSize, step: 1 | -1): TextSize | undefined {
	return TEXT_SIZES[TEXT_SIZES.indexOf(current) + step];
}

/** Call once, in the browser, when the app starts. */
export function initTheme(): void {
	showTheme(read(THEME_KEY) === 'dark' ? 'dark' : 'light');
	showContrast(read(CONTRAST_KEY) === 'high');
	const stored = Number(read(TEXT_SIZE_KEY));
	showTextSize(TEXT_SIZES.find((size) => size === stored) ?? DEFAULT_TEXT_SIZE);
}
