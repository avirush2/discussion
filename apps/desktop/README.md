# WizCol-Chat for Mac and Windows

An Electron app that shows the live site, <https://freedi-test-chat.web.app>, in a window of its
own. Changes to the site reach it without a new version of the app.

- **Closing the window keeps the app running.** On a Mac the Dock icon stays, and a click on it
  brings the window back. On Windows the window is minimised, so the taskbar icon stays.
- **To really quit:** Cmd+Q on a Mac. On Windows, Ctrl+Q, or right-click the taskbar icon and
  choose **Quit WizCol-Chat**.
- **Sign-in goes through the browser**, because Google refuses to sign people in inside an app
  window. The site's `/desktop-signin` page hands the answer back with a `wizcol-chat://` link.
- **Notifications** come from the running app, not from web push, so there are none after quitting.

What the site can ask of the app is in `src/preload.cjs`, with its types in
`apps/chat/src/lib/desktop.ts`. The site must be deployed before an app that needs something new.

## Run and build

This folder is not one of the npm workspaces, so that a deploy does not download Electron.

```
cd apps/desktop
npm install
npm run start:emulators   # the chat from `npm run dev:emulators`
npm start                 # the live site
npm run build:mac         # dist/WizCol-Chat-…-mac-arm64.dmg (Apple chip) and …-mac-x64.dmg (Intel)
npm run build:win         # dist/WizCol-Chat-…-win-x64.exe
```

`wizcol-chat://` links reach only a built app, so signing in works only there.

## Before giving it to other people

The builds are not signed. A Mac blocks a downloaded copy, and Windows shows a SmartScreen
warning. Signing needs an Apple Developer ID and a Windows code-signing certificate.
The app does not update itself: a change in this folder needs a new download.
