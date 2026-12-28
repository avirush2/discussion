/** GET `/api/push-place?id=` — what a push is about, for the service worker: { place: { title, url } | null }. */
import { error, isHttpError, json, type RequestHandler } from '@sveltejs/kit';
import { pushPlaceOf } from '$lib/server/groups';

export const GET: RequestHandler = async ({ locals, url }) => {
	const headers = { 'cache-control': 'private, no-store' };
	if (!locals.user) return json({ error: 'Not authenticated' }, { status: 401, headers });
	try {
		const id = url.searchParams.get('id');
		if (!id || id.includes('/')) throw error(400, 'Invalid request');

		return json({ place: await pushPlaceOf(id, locals.user.uid) }, { headers });
	} catch (e) {
		if (isHttpError(e)) return json({ error: e.body.message }, { status: e.status, headers });

		return json({ error: 'Failed' }, { status: 500, headers });
	}
};
