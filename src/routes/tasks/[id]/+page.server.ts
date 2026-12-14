import { error } from '@sveltejs/kit';
import { getById } from '../../../lib/server/taskStore';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	// The id comes from the URL: /tasks/2 -> params.id === '2'.
	const task = await getById(Number(params.id));

	if (!task) {
		error(404, 'Task not found');
	}

	return { task };
};
