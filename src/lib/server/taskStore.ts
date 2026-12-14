import type { Priority, Task } from '../types';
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

// The next id is one higher than the biggest id in use, so ids stay unique
// even after tasks have been removed.
let nextId = Math.max(0, ...tasks.map((task) => task.id)) + 1;

export async function add(
	title: string,
	priority: Priority,
	dueDate?: string
): Promise<Task> {
	const task: Task = { id: nextId++, title, done: false, priority };

	// Only store a due date when the user provided one.
	if (dueDate) task.dueDate = dueDate;

	tasks.push(task);
	return { ...task };
}

export async function toggle(id: number): Promise<Task | undefined> {
	const task = tasks.find((item) => item.id === id);
	if (!task) return undefined;

	task.done = !task.done;
	return { ...task };
}

export async function remove(id: number): Promise<boolean> {
	const index = tasks.findIndex((item) => item.id === id);
	if (index === -1) return false;

	tasks.splice(index, 1);
	return true;
}
