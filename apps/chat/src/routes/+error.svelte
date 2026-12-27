<!-- Any screen that could not be opened. The installed app has no browser buttons, so the way out is here. -->
<script lang="ts">
	import { page } from '$app/state';
	import { t } from '$lib/i18n';
	import AppBar from '$lib/components/messenger/AppBar.svelte';

	const title = $derived(
		page.status === 404
			? $t('This page was not found')
			: page.status === 403
				? $t('You do not have access to this page')
				: $t('Something went wrong'),
	);
	const mayPass = $derived(page.status >= 500);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="robots" content="noindex" />
</svelte:head>

<AppBar title="WizCol Chat" backHref="/chats" />

<main class="problem">
	<h2 class="problem__title">{title}</h2>
	{#if mayPass}
		<button class="problem__btn" onclick={() => location.reload()}>{$t('Try again')}</button>
	{/if}
	<a class="problem__btn" href="/chats">{$t('Back to chats')}</a>
</main>

<style lang="scss">
	.problem {
		flex: 1;
		display: grid;
		place-content: center;
		justify-items: center;
		gap: var(--space-md);
		padding: var(--space-lg);
		text-align: center;
	}
	.problem__title {
		margin: 0;
		font-size: 1.3rem;
		color: var(--text-primary);
	}
	.problem__btn {
		display: inline-grid;
		place-items: center;
		min-height: 44px;
		padding: 0 var(--space-lg);
		border: 1px solid var(--chat-divider);
		border-radius: var(--radius-pill);
		background: var(--bg-muted);
		color: var(--text-primary);
		font: inherit;
		font-weight: 600;
		cursor: pointer;
	}
</style>
