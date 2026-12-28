/** The push worker (`static/firebase-messaging-sw.js`), with a stand-in for Firebase that behaves like the real one. */
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const code = readFileSync(new URL('../../../static/firebase-messaging-sw.js', import.meta.url), 'utf8');

type Payload = { notification?: { title: string; body: string }; data?: Record<string, string> };
type PushEvent = { data: { json: () => Payload }; waitUntil: (job: Promise<unknown>) => void };

const freediPush: Payload = {
	notification: { title: 'New statement from Barak', body: '"Shall we meet at 8?"' },
	data: { creatorName: 'Barak', parentId: 'g1', statementId: 'm1', url: '/statement/g1?focusId=m1', tag: 'discussion-g1' },
};

describe('push worker', () => {
	const show = vi.fn();
	const fetched = vi.fn();
	let push: (payload: Payload) => Promise<void>;

	beforeEach(() => {
		show.mockReset();
		fetched.mockReset();
		fetched.mockResolvedValue({ ok: true, json: async () => ({ place: { title: 'Neighbours', url: '/g/g1' } }) });
		const listeners: ((event: PushEvent) => void)[] = [];
		const listen = (type: string, run: (event: PushEvent) => void) => {
			if (type === 'push') listeners.push(run);
		};
		let background: (payload: Payload) => Promise<void>;
		const self = {
			addEventListener: listen,
			location: 'https://chat.test/sw.js?projectId=p&messagingSenderId=1',
			registration: { showNotification: show },
		};
		runInNewContext(code, {
			self,
			URL,
			AbortSignal,
			navigator: {},
			fetch: fetched,
			console,
			setTimeout: (run: () => void) => run(),
			importScripts: (address: string) => {
				if (!address.includes('messaging')) return;
				// Like Firebase: shows a ready-made notification, and then also tells the app.
				listen('push', (event) => {
					const payload = event.data.json();
					if (payload.notification) show(payload.notification.title, payload.notification);
					event.waitUntil(background(payload));
				});
			},
			firebase: {
				initializeApp: () => {},
				messaging: () => ({ onBackgroundMessage: (run: typeof background) => (background = run) }),
			},
		});
		push = async (payload) => {
			const jobs: Promise<unknown>[] = [];
			const event = { data: { json: () => payload }, waitUntil: (job: Promise<unknown>) => void jobs.push(job) };
			for (const run of listeners) run(event);
			await Promise.all(jobs);
		};
	});

	it('shows one notification, with the group, the writer and the message', async () => {
		await push(freediPush);
		expect(show).toHaveBeenCalledTimes(1);
		const [title, options] = show.mock.calls[0];
		expect(title).toBe('Neighbours');
		expect(options.body).toBe('Barak: Shall we meet at 8?');
		expect(options.data.url).toBe('/g/g1');
	});

	it('still shows the writer and the message when the group is unknown', async () => {
		fetched.mockRejectedValue(new Error('offline'));
		await push(freediPush);
		expect(show).toHaveBeenCalledTimes(1);
		const [title, options] = show.mock.calls[0];
		expect(title).toBe('Barak');
		expect(options.body).toBe('Shall we meet at 8?');
		expect(options.data.url).toBe('/statement/g1?focusId=m1');
	});

	it('leaves the words of other pushes alone', async () => {
		await push({ notification: { title: 'A new level', body: 'Well done' }, data: { url: '/my' } });
		await push({ data: { title: 'Group', body: 'Dana: hello', url: '/g/2', tag: '2' } });
		expect(show.mock.calls.map(([title, options]) => [title, options.body])).toEqual([
			['A new level', 'Well done'],
			['Group', 'Dana: hello'],
		]);
		expect(fetched).not.toHaveBeenCalled();
	});
});
