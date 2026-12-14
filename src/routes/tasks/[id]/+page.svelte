<script lang="ts">
	import { getBoardState } from '../../../lib/state/board.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// The layout owns the one BoardState instance; this page only reads the
	// same context value, so its pin button and the board header stay in sync.
	const board = getBoardState();
	let pinned = $derived(board.isPinned(data.task.id));

	let priorityLabel = $derived(
		data.task.priority === 'high' ? 'High' : data.task.priority === 'medium' ? 'Medium' : 'Low'
	);
</script>

<svelte:head>
	<title>{data.task.title} | Task Board</title>
</svelte:head>

<h1>{data.task.title}</h1>

<button
	type="button"
	class="pin"
	class:pinned
	aria-pressed={pinned}
	onclick={() => board.togglePin(data.task.id)}
>
	{pinned ? 'Unpin' : 'Pin'}
</button>

<dl>
	<dt>Priority</dt>
	<dd
		class="priority"
		class:high={data.task.priority === 'high'}
		class:medium={data.task.priority === 'medium'}
		class:low={data.task.priority === 'low'}>{priorityLabel}</dd
	>

	<dt>Due date</dt>
	<dd class:missing={!data.task.dueDate}
		>{data.task.dueDate ?? 'No due date'}</dd
	>

	<dt>Status</dt>
	<dd>{data.task.done ? 'Done' : 'Open'}</dd>
</dl>

<p class="back"><a href="/">← Back to board</a></p>

<style>
	h1 {
		margin: 0 0 1rem;
		font-size: 1.6rem;
	}

	.pin {
		margin: 0 0 1rem;
		padding: 0.45rem 0.8rem;
		border: 1px solid var(--color-border);
		border-radius: 0.4rem;
		background: var(--color-surface);
		color: var(--color-text);
		font: inherit;
		font-size: 0.9rem;
		cursor: pointer;
	}

	.pin:hover {
		border-color: var(--color-accent);
		color: var(--color-accent);
	}

	.pin.pinned {
		background: var(--color-accent);
		border-color: var(--color-accent);
		color: var(--color-accent-contrast);
	}

	dl {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.5rem 1rem;
		align-items: center;
		margin: 0 0 1.5rem;
	}

	dt {
		color: var(--color-muted);
		font-size: 0.85rem;
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}

	dd {
		margin: 0;
	}

	dd.missing {
		color: var(--color-muted);
		font-style: italic;
	}

	.priority {
		justify-self: start;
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

	.back a {
		color: var(--color-accent);
	}

	/* Dark theme: lighter badge text on deeper tints. */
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
</style>
