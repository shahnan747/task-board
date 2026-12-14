import type { Task } from '../types';
import { createInitialTasks } from '../data/tasks';

// The whole "database": a plain array kept in memory on the server.
// Every request reads the same data until the server restarts.
let tasks: Task[] = createInitialTasks();

// A real database takes time to answer. Delaying getAll() makes that
// visible, so we notice when the page waits for the server.
const DB_DELAY_MS = 500;

function wait(ms: number): Promise<void> {
	return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getAll(): Promise<Task[]> {
	await wait(DB_DELAY_MS);
	return tasks.map((task) => ({ ...task }));
}

export async function getById(id: number): Promise<Task | undefined> {
	const task = tasks.find((item) => item.id === id);
	return task ? { ...task } : undefined;
}
