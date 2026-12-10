export type Priority = 'high' | 'medium' | 'low';

export type Filter = 'all' | 'open' | 'done';

export type Task = {
	id: number;
	title: string;
	done: boolean;
	priority: Priority;
};
