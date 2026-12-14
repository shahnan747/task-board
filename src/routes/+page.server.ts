import { fail, redirect } from '@sveltejs/kit';
import { add, getAll, remove, toggle } from '../lib/server/taskStore';
import type { Priority } from '../lib/types';
import type { Actions, PageServerLoad } from './$types';

const PRIORITIES: Priority[] = ['high', 'medium', 'low'];

function isPriority(value: string): value is Priority {
	return PRIORITIES.includes(value as Priority);
}

// The date input sends YYYY-MM-DD. This also rejects impossible dates such
// as 2026-02-31 that would otherwise roll over to another day.
function isValidDate(value: string): boolean {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

	const [year, month, day] = value.split('-').map(Number);
	const date = new Date(Date.UTC(year, month - 1, day));

	return (
		date.getUTCFullYear() === year &&
		date.getUTCMonth() === month - 1 &&
		date.getUTCDate() === day
	);
}

// Today in the server's time zone, formatted the same way as the input
// (YYYY-MM-DD), so a plain string comparison shows past dates.
function today(): string {
	const now = new Date();
	const month = String(now.getMonth() + 1).padStart(2, '0');
	const day = String(now.getDate()).padStart(2, '0');

	return `${now.getFullYear()}-${month}-${day}`;
}

export const load: PageServerLoad = async () => {
	const tasks = await getAll();
	return { tasks };
};

export const actions: Actions = {
	// Adds a task. The browser may check the fields too, but the server
	// always validates again because a request can skip the browser checks.
	create: async ({ request }) => {
		const data = await request.formData();
		const title = String(data.get('title') ?? '');
		const priority = String(data.get('priority') ?? '');
		const dueDate = String(data.get('dueDate') ?? '').trim();
		const trimmed = title.trim();

		// Every failure sends all typed values back, so the form can refill
		// the title, priority and due date exactly as the user left them.
		const invalid = (error: string) =>
			fail(400, { error, title, priority, dueDate });

		if (trimmed.length === 0) {
			return invalid('Please enter a title.');
		}

		if (trimmed.length < 3 || trimmed.length > 60) {
			return invalid('The title must be between 3 and 60 characters.');
		}

		if (!isPriority(priority)) {
			return invalid('Priority must be high, medium or low.');
		}

		// An empty due date is allowed. Anything else must be a real date
		// that is today or later.
		if (dueDate !== '') {
			if (!isValidDate(dueDate)) {
				return invalid('Please enter a valid due date.');
			}

			if (dueDate < today()) {
				return invalid('The due date cannot be earlier than today.');
			}
		}

		const task = await add(trimmed, priority, dueDate || undefined);
		redirect(303, `/tasks/${task.id}`);
	},

	// Flips one task between open and done.
	toggle: async ({ request }) => {
		const data = await request.formData();
		const id = Number(data.get('id'));

		if (!Number.isInteger(id)) {
			return fail(400, { error: 'Invalid task id.' });
		}

		const task = await toggle(id);

		if (!task) {
			return fail(404, { error: 'Task not found.' });
		}

		return { success: true };
	},

	// Removes one task from the list.
	delete: async ({ request }) => {
		const data = await request.formData();
		const id = Number(data.get('id'));

		if (!Number.isInteger(id)) {
			return fail(400, { error: 'Invalid task id.' });
		}

		const removed = await remove(id);

		if (!removed) {
			return fail(404, { error: 'Task not found.' });
		}

		return { success: true };
	}
};
