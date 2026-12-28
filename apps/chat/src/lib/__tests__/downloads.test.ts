import { describe, expect, it } from 'vitest';
import { platformOf, platformsFor } from '../downloads';

const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/18.0 Safari/605.1.15';

describe('platformOf', () => {
	it.each([
		['mac', MAC, 0],
		['ios', MAC, 5], // iPad
		['ios', 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', 5],
		['windows', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 10],
		['android', 'Mozilla/5.0 (Linux; Android 14; Pixel 8)', 5],
		[null, 'Mozilla/5.0 (X11; Linux x86_64)', 0],
	])('%s', (platform, userAgent, touchPoints) => {
		expect(platformOf(userAgent, touchPoints)).toBe(platform);
	});
});

it('offers the app of this device first, and all of them once', () => {
	expect(platformsFor('android')).toEqual(['android', 'mac', 'windows', 'ios']);
	expect(platformsFor(null)).toHaveLength(4);
});
