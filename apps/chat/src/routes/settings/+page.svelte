<script lang="ts">
	import { goto, invalidateAll } from '$app/navigation';
	import type { PageData } from './$types';
	import { LANGS, LANGUAGE_NAMES, lang, setLanguage, t } from '$lib/i18n';
	import {
		highContrast,
		nextTextSize,
		setHighContrast,
		setTextSize,
		setTheme,
		textSize,
		theme,
	} from '$lib/theme';
	import { signOutEverywhere } from '$lib/firebaseClient';
	import Avatar from '$lib/components/Avatar.svelte';
	import AppBar from '$lib/components/messenger/AppBar.svelte';
	import Icon from '$lib/components/messenger/Icon.svelte';
	import ListRow from '$lib/components/messenger/ListRow.svelte';
	import RowButton from '$lib/components/messenger/RowButton.svelte';

	let { data }: { data: PageData } = $props();

	let signingOut = $state(false);

	async function changeLanguage(next: string) {
		setLanguage(next);
		if (!data.user) return;
		// Also remember it on the account, for other devices. The local copy is
		// already saved, so a failure here needs no message.
		await fetch('/api/user/language', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ lang: next }),
		}).catch(() => {});
	}

	function stepTextSize(step: 1 | -1) {
		const next = nextTextSize($textSize, step);
		if (next) setTextSize(next);
	}

	async function signOut() {
		if (signingOut) return;
		signingOut = true;
		try {
			await signOutEverywhere();
			await goto('/signin');
			await invalidateAll();
		} finally {
			signingOut = false;
		}
	}
</script>

<svelte:head>
	<title>{$t('Settings')}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

{#snippet chevron()}<span class="muted"><Icon name="chevron" size={18} flipInRtl /></span>{/snippet}

<AppBar title={$t('Settings')} backHref={data.user ? '/chats' : '/questions'} />

<main class="settings">
	{#if data.user}
		<section class="settings__card">
			<ListRow
				href={`/u/${data.user.uid}`}
				title={data.user.displayName ?? data.user.email ?? $t('You')}
				subtitle={$t('Your profile')}
				trailing={chevron}
			>
				{#snippet leading()}
					<Avatar name={data.user?.displayName ?? null} photoURL={data.user?.photoURL ?? null} />
				{/snippet}
			</ListRow>
		</section>
	{/if}

	<section class="settings__card">
		{#if data.user}
			<ListRow href="/settings/notifications" title={$t('Notifications')} trailing={chevron} />
		{/if}
		<label class="settings__control">
			<span>{$t('Language')}</span>
			<select value={$lang} onchange={(e) => changeLanguage(e.currentTarget.value)}>
				{#each LANGS as code (code)}
					<option value={code}>{LANGUAGE_NAMES[code]}</option>
				{/each}
			</select>
		</label>
	</section>

	<section class="settings__card" aria-labelledby="accessibility-title">
		<h2 class="settings__heading" id="accessibility-title">{$t('Accessibility')}</h2>
		<div class="settings__control settings__control--plain">
			<span id="text-size-label">{$t('Text size')}</span>
			<div class="stepper" role="group" aria-labelledby="text-size-label">
				<!-- aria-disabled, not disabled: the button keeps the focus at the end of the range. -->
				<button
					type="button"
					aria-label={$t('Smaller text')}
					aria-disabled={!nextTextSize($textSize, -1)}
					onclick={() => stepTextSize(-1)}
				>
					A−
				</button>
				<output dir="ltr">{$textSize}%</output>
				<button
					type="button"
					aria-label={$t('Larger text')}
					aria-disabled={!nextTextSize($textSize, 1)}
					onclick={() => stepTextSize(1)}
				>
					A+
				</button>
			</div>
		</div>
		<label class="settings__control">
			<span>{$t('High contrast')}</span>
			<input
				type="checkbox"
				role="switch"
				checked={$highContrast}
				onchange={(e) => setHighContrast(e.currentTarget.checked)}
			/>
		</label>
		<label class="settings__control">
			<span>{$t('Dark mode')}</span>
			<input
				type="checkbox"
				role="switch"
				checked={$theme === 'dark'}
				onchange={(e) => setTheme(e.currentTarget.checked ? 'dark' : 'light')}
			/>
		</label>
	</section>

	<section class="settings__card">
		<ListRow
			href="/questions"
			title={$t('Public questions')}
			subtitle={$t('Discussions that anyone can read')}
			trailing={chevron}
		/>
		<ListRow
			href="/download"
			title={$t('Get the app')}
			subtitle={$t('For your computer and phone, and to share')}
			trailing={chevron}
		/>
	</section>

	<section class="settings__card">
		{#if data.user}
			<RowButton icon="exit" label={signingOut ? $t('Signing out…') : $t('Sign out')} danger onclick={signOut} />
		{:else}
			<ListRow href="/signin" title={$t('Sign in')} trailing={chevron} />
		{/if}
	</section>
</main>

<style lang="scss">
	.settings {
		flex: 1;
		display: grid;
		align-content: start;
		gap: var(--space-sm);
		padding-bottom: var(--space-xl);
		background: var(--chat-wallpaper);
	}
	.settings__card {
		background: var(--chat-bar);
	}
	.settings__heading {
		margin: 0;
		padding: var(--space-md) var(--space-md) 0;
		font-family: var(--font-label);
		font-size: 0.85rem;
		font-weight: 500;
		color: var(--text-muted);
	}
	.settings__control {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-md);
		min-height: 64px;
		margin: 0 var(--space-md);
		border-bottom: 1px solid var(--chat-divider);
		font-weight: 600;
		color: var(--text-primary);
		cursor: pointer;

		&--plain {
			cursor: default;
		}

		select {
			font: inherit;
			font-weight: 400;
			color: var(--text-body);
			background: var(--bg-muted);
			border: none;
			border-radius: var(--radius-sm);
			padding: var(--space-sm);
		}
		input {
			width: 40px;
			height: 22px;
			accent-color: var(--chat-unread);
		}
	}
	.stepper {
		display: flex;
		align-items: center;
		gap: var(--space-xs);

		button {
			min-width: 44px;
			min-height: 44px;
			border: 1px solid var(--border-strong);
			border-radius: var(--radius-sm);
			background: var(--bg-muted);
			color: var(--text-body);
			font: inherit;
			cursor: pointer;

			&[aria-disabled='true'] {
				opacity: 0.5;
				cursor: default;
			}
			&:focus-visible {
				outline: 2px solid var(--chat-unread);
				outline-offset: 2px;
			}
		}
		output {
			min-width: 3.5rem;
			text-align: center;
			font-weight: 400;
		}
	}
</style>
