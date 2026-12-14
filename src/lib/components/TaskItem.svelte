<script lang="ts">
	import { enhance } from '$app/forms';
	import { getBoardState } from '../state/board.svelte';
	import type { Task } from '../types';

	let {
		task,
		selected = false,
		onSelect
	}: {
		task: Task;
		selected?: boolean;
		onSelect: (id: number) => void;
	} = $props();

	// Each row reads the shared BoardState for its own pin button; the layout
	// header reads the same instance for the live pinned count.
	const board = getBoardState();
	let pinned = $derived(board.isPinned(task.id));

	let label = $derived(
		task.priority === 'high' ? '! High' : task.priority === 'medium' ? 'Medium' : 'Low'
	);
</script>

<li class:done={task.done} class:selected>
	<div
		class="row"
		role="button"
		aria-pressed={selected}
		tabindex="0"
		onclick={() => onSelect(task.id)}
		onkeydown={(event) => {
			// Ignore keys pressed on the checkbox, pin or delete controls inside
			// the row; only the row itself should select the task.
			if (event.target !== event.currentTarget) return;
			if (event.key === 'Enter' || event.key === ' ') {
				event.preventDefault();
				onSelect(task.id);
			}
		}}
	>
		<form method="POST" action="?/toggle" use:enhance class="inline-form">
			<input type="hidden" name="id" value={task.id} />
			<input
				type="checkbox"
				checked={task.done}
				onchange={(event) => event.currentTarget.form?.requestSubmit()}
				aria-label={`Mark "${task.title}" done`}
			/>
		</form>
		<div class="details">
			<a class="title" href={`/tasks/${task.id}`}>{task.title}</a>
			<span class="due" class:missing={!task.dueDate}
				>{task.dueDate ? `Due ${task.dueDate}` : 'No due date'}</span
			>
		</div>
		<span
			class="priority"
			class:high={task.priority === 'high'}
			class:medium={task.priority === 'medium'}
			class:low={task.priority === 'low'}>{label}</span
		>
		<button
			type="button"
			class="pin"
			class:pinned
			aria-pressed={pinned}
			aria-label={`${pinned ? 'Unpin' : 'Pin'} "${task.title}"`}
			title={pinned ? 'Unpin task' : 'Pin task'}
			onclick={(event) => {
				event.stopPropagation();
				board.togglePin(task.id);
			}}
		>
			<span aria-hidden="true">📌</span>
		</button>
		<form method="POST" action="?/delete" use:enhance class="inline-form">
			<input type="hidden" name="id" value={task.id} />
			<button
				type="submit"
				onclick={(event) => {
					event.stopPropagation();
				}}>Delete</button
			>
		</form>
	</div>
</li>

<style>
	li {
		margin: 0 -0.4rem;
	}

	.row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.4rem;
		border-left: 3px solid transparent;
		border-radius: 0.4rem;
		cursor: pointer;
	}

	.row:hover {
		background: var(--color-bg);
	}

	.row:focus-visible {
		outline: 2px solid var(--color-accent);
		outline-offset: -2px;
	}

	li.selected .row {
		background: var(--color-bg);
		border-left-color: var(--color-accent);
	}

	.inline-form {
		display: flex;
		margin: 0;
	}

	.details {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-width: 0;
	}

	.title {
		color: inherit;
		text-decoration: none;
	}

	.title:hover {
		text-decoration: underline;
	}

	.due {
		color: var(--color-muted);
		font-size: 0.75rem;
	}

	.due.missing {
		font-style: italic;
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

	.pin {
		padding: 0.2rem 0.4rem;
		font-size: 0.85rem;
		line-height: 1;
		background: transparent;
		border-color: transparent;
		filter: grayscale(1);
		opacity: 0.55;
	}

	.pin:hover,
	.pin.pinned {
		background: var(--color-bg);
		border-color: var(--color-accent);
		filter: none;
		opacity: 1;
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

	/* The pin is a toggle, not a destructive action, so it keeps the accent
	   colour on hover in dark mode too. */
	:global(.dark) .pin:hover,
	:global(.dark) .pin.pinned {
		border-color: var(--color-accent);
		color: var(--color-accent);
	}
</style>
