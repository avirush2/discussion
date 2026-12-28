/** GET `/g/[id]/hidden?message=<id>`: what a hidden message said and why it was hidden. For admins only. */
import { error, json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import { viewHidden } from '$lib/server/messageHide';

export const GET: RequestHandler = async ({ locals, params, url }) => {
	if (!locals.user) throw error(401, 'Not authenticated');
	const messageId = url.searchParams.get('message');
	if (!messageId || messageId.includes('/')) throw error(400, 'Missing message');

	return json(await viewHidden(locals.user, params.id, messageId), { headers: { 'Cache-Control': 'no-store' } });
};
