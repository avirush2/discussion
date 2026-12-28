/** What the site can ask of the app. Its types are in `apps/chat/src/lib/desktop.ts`. */
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('wizcolDesktop', {
	signIn: () => ipcRenderer.invoke('sign-in'),
	notify: ({ title, body, path }) => ipcRenderer.send('notify', { title, body, path }),
	setUnread: (unread) => ipcRenderer.send('unread', unread),
	onOpen: (listener) => {
		const onOpen = (_event, path) => listener(path);
		ipcRenderer.on('open', onOpen);

		return () => ipcRenderer.off('open', onOpen);
	},
});
