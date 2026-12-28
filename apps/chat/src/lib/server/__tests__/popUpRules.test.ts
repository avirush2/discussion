import { describe, expect, it, vi } from 'vitest';
import { NotificationFrequency, createDefaultNotificationSettings } from '@freedi/shared-types';

vi.mock('../firebaseAdmin', () => ({ adminDb: {} }));

import { accountAllowsInApp, allowsWhileAway, quietSubscription } from '../popUpRules';

const NOW = 1_000_000;
const settings = createDefaultNotificationSettings('u1', NOW, 'UTC');

describe('quietSubscription', () => {
	it('lets an ordinary group pop up', () => {
		expect(quietSubscription(settings, {}, NOW)).toBe(false);
		expect(quietSubscription(settings, { notificationFrequency: NotificationFrequency.INSTANT }, NOW)).toBe(false);
	});

	it('quiets a group muted until later, but not one whose mute ended', () => {
		expect(quietSubscription(settings, { mutedUntil: NOW + 1 }, NOW)).toBe(true);
		expect(quietSubscription(settings, { mutedUntil: NOW - 1 }, NOW)).toBe(false);
	});

	it('quiets a group set to daily, weekly or none', () => {
		for (const f of [NotificationFrequency.DAILY, NotificationFrequency.WEEKLY, NotificationFrequency.NONE]) {
			expect(quietSubscription(settings, { notificationFrequency: f }, NOW)).toBe(true);
		}
	});

	it('quiets a group with in-app notices turned off', () => {
		expect(quietSubscription(settings, { getInAppNotification: false }, NOW)).toBe(true);
	});

	it('follows the general "none" only when the group has no choice of its own', () => {
		const none = { ...settings, defaultFrequency: NotificationFrequency.NONE };
		expect(quietSubscription(none, {}, NOW)).toBe(true);
		expect(quietSubscription(none, { notificationFrequency: NotificationFrequency.INSTANT }, NOW)).toBe(false);
	});
});

describe('accountAllowsInApp', () => {
	it('is on by default, off when paused or in-app is off', () => {
		expect(accountAllowsInApp(settings)).toBe(true);
		expect(accountAllowsInApp({ ...settings, muted: true })).toBe(false);
		expect(accountAllowsInApp({ ...settings, defaultChannels: { ...settings.defaultChannels, inApp: false } })).toBe(false);
	});
});

describe('allowsWhileAway', () => {
	const noon = Date.UTC(2026, 0, 1, 12);
	const quietHours = { enabled: true, startTime: '11:00', endTime: '13:00', timezone: 'Etc/UTC' };

	it('is silent in quiet hours only', () => {
		expect(allowsWhileAway({ ...settings, quietHours }, noon)).toBe(false);
		expect(allowsWhileAway({ ...settings, quietHours }, noon + 2 * 3_600_000)).toBe(true);
	});

	it('is silent when pushes are off', () => {
		const defaultChannels = { ...settings.defaultChannels, push: false };
		const awake = { ...quietHours, enabled: false };
		expect(allowsWhileAway({ ...settings, quietHours: awake }, noon)).toBe(true);
		expect(allowsWhileAway({ ...settings, quietHours: awake, defaultChannels }, noon)).toBe(false);
	});
});
