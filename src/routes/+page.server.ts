import { getAll } from '../lib/server/taskStore';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const tasks = await getAll();
	return { tasks };
};
