/** Runs the real app and checks that closing keeps it, with its icon, alive. `npm run smoke`. */
import { app, BrowserWindow } from 'electron';

const TIMEOUT_MS = 60_000;
const IS_MAC = process.platform === 'darwin';

function fail(why) {
	console.error('FAIL', why);
	app.exit(1);
}

async function until(what, check) {
	const end = Date.now() + 20_000;
	while (Date.now() < end) {
		if (await check()) return console.log('ok', what);
		await new Promise((resolve) => setTimeout(resolve, 100));
	}
	throw new Error(what);
}

setTimeout(() => fail('timeout'), TIMEOUT_MS);
await import('../src/main.js');

async function run() {
	let win;
	await until('a window opens', () => (win = BrowserWindow.getAllWindows()[0]));
	const ask = (code) => win.webContents.executeJavaScript(code, true);
	await until('the site loads', () => win.webContents.getURL().startsWith('https:') && !win.webContents.isLoading());
	await until('the site finds the app', () => ask('typeof window.wizcolDesktop?.signIn === "function"'));

	win.close();
	await until('closing keeps the window', () => !win.isDestroyed() && (IS_MAC ? !win.isVisible() : win.isMinimized()));
	await ask('window.wizcolDesktop.setUnread(3)');
	await ask('window.wizcolDesktop.setUnread(0)');
	await ask('window.wizcolDesktop.notify({ title: "Test", body: "Test", path: "/settings" })');

	// A click on the Dock icon, or starting the app again.
	if (IS_MAC) app.emit('activate');
	else app.emit('second-instance', {}, []);
	await until('it comes back', () => win.isVisible() && !win.isMinimized());

	app.on('will-quit', () => console.log('ok quitting ends it'));
	app.quit();
}

void app.whenReady().then(run).catch((error) => fail(error.message));
