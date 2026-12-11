<script lang="ts">
	import type { Task } from '../types';

	let {
		task,
		onToggle,
		onDelete
	}: {
		task: Task;
		onToggle: (id: number) => void;
		onDelete: (id: number) => void;
	} = $props();

	let label = $derived(
		task.priority === 'high' ? '! High' : task.priority === 'medium' ? 'Medium' : 'Low'
	);
</script>

<li class:done={task.done}>
	<input
		type="checkbox"
		checked={task.done}
		onchange={() => onToggle(task.id)}
		aria-label={`Mark "${task.title}" done`}
	/>
	<a class="title" href={`/tasks/${task.id}`}>{task.title}</a>
	<span
		class="priority"
		class:high={task.priority === 'high'}
		class:medium={task.priority === 'medium'}
		class:low={task.priority === 'low'}>{label}</span
	>
	<button type="button" onclick={() => onDelete(task.id)}>Delete</button>
</li>

<style>
	li {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.4rem 0;
	}

	.title {
		flex: 1;
		min-width: 0;
		color: inherit;
		text-decoration: none;
	}

	.title:hover {
		text-decoration: underline;
	}

	.done .title {
		text-decoration: line-through;
		color: var(--color-muted);
	}

	.priority {
		font-size: 0.75rem;
		font-weight: 600;
		padding: 0.1rem 0.45rem;
		border-radius: 999px;
	}

	.priority.high {
		color: var(--priority-high);
		background: var(--priority-high-bg);
	}

	.priority.medium {
		color: var(--priority-medium);
		background: var(--priority-medium-bg);
	}

	.priority.low {
		color: var(--priority-low);
		background: var(--priority-low-bg);
	}

	button {
		padding: 0.25rem 0.6rem;
		border: 1px solid var(--color-border);
		border-radius: 0.4rem;
		background: var(--color-surface);
		cursor: pointer;
	}

	button:hover {
		border-color: var(--priority-high);
		color: var(--priority-high);
	}

	input[type='checkbox'] {
		accent-color: var(--color-accent);
	}

	/* Dark theme: lighter badge text on deeper tints, and surface-matched buttons. */
	:global(.dark) .priority.high {
		color: #ff9b93;
		background: #402320;
	}

	:global(.dark) .priority.medium {
		color: #ffc078;
		background: #3a2b14;
	}

	:global(.dark) .priority.low {
		color: #93d99a;
		background: #1e3523;
	}

	:global(.dark) button {
		background: #1c212a;
		border-color: #333b47;
		color: #e6e9ee;
	}

	:global(.dark) button:hover {
		border-color: #ff9b93;
		color: #ff9b93;
	}
</style>
