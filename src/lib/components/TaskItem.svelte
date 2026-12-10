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
</script>

<li>
	<input
		type="checkbox"
		checked={task.done}
		onchange={() => onToggle(task.id)}
		aria-label={`Mark "${task.title}" done`}
	/>
	<span class:done={task.done}>{task.title}</span>
	{#if task.priority === 'high'}
		<span class="priority high">! High</span>
	{:else if task.priority === 'medium'}
		<span class="priority medium">Medium</span>
	{:else}
		<span class="priority low">Low</span>
	{/if}
	<button type="button" onclick={() => onDelete(task.id)}>Delete</button>
</li>

<style>
	li {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.25rem 0;
	}

	.done {
		text-decoration: line-through;
		color: #888;
	}

	.priority {
		font-size: 0.8rem;
		padding: 0 0.4rem;
		border-radius: 0.25rem;
		background: #eee;
	}

	.high {
		color: #b00;
	}

	.low {
		color: #555;
	}
</style>
