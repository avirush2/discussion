/** The apps for computers and phones, offered on `/download`. */

export type Platform = 'mac' | 'windows' | 'android' | 'ios';

const RELEASE = 'https://github.com/delib-org/discussion/releases/latest/download';

/** The newest installers. `.github/workflows/desktop.yml` publishes them under these names. */
export const INSTALLERS = {
	mac: `${RELEASE}/WizCol-Chat-mac.dmg`,
	windows: `${RELEASE}/WizCol-Chat-win.exe`,
} as const;

/** What this device is; null for one we have no app for, such as Linux. */
export function platformOf(userAgent: string, touchPoints = 0): Platform | null {
	if (/android/i.test(userAgent)) return 'android';
	if (/iphone|ipad|ipod/i.test(userAgent)) return 'ios';
	// An iPad says it is a Mac, but no Mac has a touch screen.
	if (/macintosh/i.test(userAgent)) return touchPoints > 1 ? 'ios' : 'mac';

	return /windows/i.test(userAgent) ? 'windows' : null;
}

const ALL: Platform[] = ['mac', 'windows', 'android', 'ios'];

/** This device's own app first. */
export const platformsFor = (mine: Platform | null): Platform[] =>
	mine ? [mine, ...ALL.filter((platform) => platform !== mine)] : ALL;
