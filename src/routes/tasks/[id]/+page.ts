import { error } from '@sveltejs/kit';
import { findTask } from '../../../lib/data/tasks';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	// The id comes from the URL: /tasks/2 -> params.id === '2'.
	const task = findTask(Number(params.id));

	if (!task) {
		error(404, 'Task not found');
	}

	return { task };
};
