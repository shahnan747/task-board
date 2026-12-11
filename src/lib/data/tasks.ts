import type { Task } from '../types';

// The original sample tasks. Everything is still in memory: there is no database.
const initialTasks: Task[] = [
	{ id: 1, title: 'Set up the project', done: true, priority: 'high' },
	{ id: 2, title: 'Build the task board', done: false, priority: 'medium' },
	{ id: 3, title: 'Review the first pull request', done: false, priority: 'low' }
];

// The home page starts from this shared array and /tasks/[id] looks tasks up
// in it, so both routes see the same in-memory data.
export const tasks: Task[] = initialTasks.map((task) => ({ ...task }));

// A fresh copy of the samples, used by Reset on the board.
export function createInitialTasks(): Task[] {
	return initialTasks.map((task) => ({ ...task }));
}

export function findTask(id: number): Task | undefined {
	return tasks.find((task) => task.id === id);
}
