<script lang="ts">
	import { get } from 'svelte/store';
	import { page } from '$app/state';
	import { desktopCallback } from '$lib/desktop';
	import { googleIdToken } from '$lib/firebaseClient';
	import { t } from '$lib/i18n';
	import AppBar from '$lib/components/messenger/AppBar.svelte';
	import WelcomeCard from '$lib/components/messenger/WelcomeCard.svelte';

	// The desktop app opens this page in the browser, because Google refuses to
	// sign people in inside an app window. The app only accepts an answer with
	// the `state` that it made up itself.
	let busy = $state(false);
	let errorMsg = $state('');
	let callback = $state('');
	const requestState = $derived(page.url.searchParams.get('state') ?? '');

	async function signIn() {
		if (callback) return openApp();
		busy = true;
		errorMsg = '';
		try {
			callback = desktopCallback(requestState, await googleIdToken());
			openApp();
		} catch (e) {
			errorMsg = e instanceof Error ? e.message : get(t)('Sign-in failed');
		} finally {
			busy = false;
		}
	}

	function openApp() {
		window.location.href = callback;
	}
</script>

<svelte:head>
	<title>{$t('Sign in')} — WizCol-Chat</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<AppBar title="WizCol-Chat" />

<WelcomeCard
	title={$t('Sign in to the desktop app')}
	text={!requestState
		? $t('This page only works when the desktop app opens it.')
		: callback
			? $t('You are signed in. You can close this page and go back to the app.')
			: $t('Continue with Google to sign in to WizCol-Chat on this computer.')}
	action={callback ? $t('Open WizCol-Chat') : busy ? $t('Signing in…') : $t('Continue with Google')}
	busy={busy || !requestState}
	error={errorMsg}
	onclick={signIn}
/>
