/** Form actions of `/g/[id]` and its branches with which an admin hides a message or brings it back. */
import { fail, type RequestEvent } from '@sveltejs/kit';
import { isHideReason } from '$lib/groups/hidden';
import { messageOf, statusOf } from './groupForms';
import { hideMessage, restoreMessage } from './messageHide';
import { requireUser } from './requireUser';

type Event = RequestEvent<{ id: string }>;

const messageIdOf = (form: FormData): string | null => {
	const id = String(form.get('messageId') ?? '');

	return id && !id.includes('/') ? id : null;
};

export const hideActions = {
	hide: async ({ locals, params, url, request }: Event) => {
		const user = requireUser(locals.user, url);
		const form = await request.formData();
		const messageId = messageIdOf(form);
		const reason = form.get('reason');
		if (!messageId || !isHideReason(reason)) return fail(400, { error: 'Missing message or reason' });
		try {
			await hideMessage(user, params.id, messageId, reason);
		} catch (e) {
			return fail(statusOf(e), { error: messageOf(e, 'Failed to hide') });
		}

		return { hidden: true };
	},
	restore: async ({ locals, params, url, request }: Event) => {
		const user = requireUser(locals.user, url);
		const messageId = messageIdOf(await request.formData());
		if (!messageId) return fail(400, { error: 'Missing message' });
		try {
			await restoreMessage(user, params.id, messageId);
		} catch (e) {
			return fail(statusOf(e), { error: messageOf(e, 'Failed to restore') });
		}

		return { restored: true };
	},
};
