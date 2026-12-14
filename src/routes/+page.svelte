<script lang="ts">
	import Card from '#lib/components/Card.svelte';
	import Clock from '#lib/components/Clock.svelte';
	import SearchBox from '#lib/components/SearchBox.svelte';
	import TaskItem from '#lib/components/TaskItem.svelte';
	import TaskStats from '#lib/components/TaskStats.svelte';
	import TipWidget from '#lib/components/TipWidget.svelte';
	import { untrack } from 'svelte';
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { getBoardState } from '../lib/state/board.svelte';
	import { getErrorManager } from '../lib/state/errors.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();

	// Shared UI state from the root layout. The header reads the same instance,
	// so pinning here updates "Pinned: N" without passing props around.
	const board = getBoardState();

	// App-level error list; toasts are rendered by the layout.
	const errors = getErrorManager();

	// The create action sends back its error plus the values the user typed.
	// The other actions never send an error, so check for one before using it.
	type CreateResult = { error: string; title: string; priority: string; dueDate: string };
	let createResult = $derived(
		form && typeof form === 'object' && 'error' in form ? (form as CreateResult) : null
	);

	// The fields start from the values the server sent back, which is what
	// keeps them filled in when JavaScript is off. With enhance the page does
	// not reload, so the text the user typed stays in the inputs anyway.
	let newTitle = $state(untrack(() => createResult?.title ?? ''));
	let newPriority = $state(untrack(() => createResult?.priority ?? 'medium'));
	let newDueDate = $state(untrack(() => createResult?.dueDate ?? ''));

	// The tasks are loaded on the server by +page.server.ts, which hands them
	// to this page as `data`. $derived keeps the list in sync with new data.
	let tasks = $derived(data.tasks);

	// Which task row is selected (null when nothing is selected).
	let selectedId = $state<number | null>(null);
	let selectedTask = $derived(tasks.find((task) => task.id === selectedId) ?? null);

	// $derived is a value computed from other reactive values;
	// it recalculates automatically whenever tasks change.
	let total = $derived(tasks.length);
	let done = $derived(tasks.filter((task) => task.done).length);
	let left = $derived(total - done);

	// Progress uses $derived (not $state) because it is purely calculated
	// from Done and Total; $derived keeps it correct automatically.
	let progress = $derived(total === 0 ? 0 : Math.round((done / total) * 100));

	// The visible list is derived from the full tasks array and the shared
	// filter/search state, so the counters above stay based on every task.
	// Pinned tasks are sorted to the top; the sort is stable, so the server
	// order is kept inside the pinned and unpinned groups.
	let visibleTasks = $derived.by(() => {
		const query = board.search.trim().toLowerCase();
		const matches = tasks.filter((task) => {
			const matchesFilter =
				board.filter === 'all'
					? true
					: board.filter === 'open'
						? !task.done
						: task.done;
			const matchesSearch = task.title.toLowerCase().includes(query);
			return matchesFilter && matchesSearch;
		});

		return matches.sort(
			(a, b) => Number(board.isPinned(b.id)) - Number(board.isPinned(a.id))
		);
	});

	// $effect runs side effects after state changes;
	// here it keeps the browser tab title in sync with "left".
	$effect(() => {
		document.title = `Task Board (${left} left)`;
	});

	function selectTask(id: number) {
		selectedId = id;
	}

	// True while invalidateAll() runs, so the button can show that the board
	// is waiting for fresh data from the server.
	let refreshing = $state(false);

	// null until the first effect run, so the server-rendered placeholder and
	// the first client render match (no hydration mismatch).
	let loadedAt = $state<Date | null>(null);
	let loadedTime = $derived(loadedAt ? loadedAt.toLocaleTimeString() : '--:--:--');

	// New server data arrives on the first load and again after invalidateAll().
	// Reading data.tasks here makes the effect re-run whenever that data changes,
	// which is exactly when we want to stamp the loaded time.
	$effect(() => {
		if (data.tasks) {
			loadedAt = new Date();
		}
	});

	async function refresh() {
		refreshing = true;
		try {
			// Re-runs the load functions for this page on the server.
			await invalidateAll();
		} finally {
			refreshing = false;
		}
	}

	// A fake async request that fails half the time, so the handling can be
	// practised without a real endpoint.
	function fakeSync(): Promise<void> {
		return new Promise((resolve, reject) => {
			setTimeout(() => {
				if (Math.random() < 0.5) {
					reject(new Error('Sync failed: the server did not answer.'));
				} else {
					resolve();
				}
			}, 600);
		});
	}

	type SyncStatus = 'idle' | 'loading' | 'success' | 'error';
	let syncStatus = $state<SyncStatus>('idle');

	// 1 initial attempt + 2 automatic retries.
	const MAX_SYNC_ATTEMPTS = 3;
	let syncAttempt = $state(0);

	async function sync() {
		syncStatus = 'loading';
		syncAttempt = 0;
		let lastError: unknown;

		// Retry loop: keep going while attempts remain. A success returns right
		// away, so later retries are skipped. Only the final failure leaves the
		// loop and becomes the error state.
		for (let attempt = 1; attempt <= MAX_SYNC_ATTEMPTS; attempt++) {
			syncAttempt = attempt;
			try {
				await fakeSync();
				syncStatus = 'success';
				return;
			} catch (error) {
				lastError = error;
				// Stay in 'loading' and try again if attempts are left.
			}
		}

		syncStatus = 'error';
		// One toast for the whole failed run, not one per attempt.
		const reason = lastError instanceof Error ? lastError.message : 'Sync failed.';
		errors.add(`${reason} (tried ${MAX_SYNC_ATTEMPTS} times)`);
	}
</script>

<h1>Task Board</h1>
<p>Our team's tasks</p>

<!-- A failure inside TipWidget only replaces this box; the rest of the board
     stays usable. "Try again" recreates the widget from scratch. -->
<svelte:boundary>
	<TipWidget />
	{#snippet failed(_error, reset)}
		<div class="widget-fallback" role="alert">
			<p>This widget failed</p>
			<button type="button" onclick={reset}>Try again</button>
		</div>
	{/snippet}
</svelte:boundary>

<div class="refresh-row">
	<button type="button" onclick={refresh} disabled={refreshing}>
		{refreshing ? 'Loading...' : 'Refresh'}
	</button>
	<p class="loaded" role="status">
		{refreshing ? 'Refreshing tasks...' : `Last loaded: ${loadedTime}`}
	</p>
</div>

<div class="sync-row">
	<button type="button" onclick={sync} disabled={syncStatus === 'loading'}>
		{syncStatus === 'loading' ? 'Syncing...' : 'Sync'}
	</button>

	{#if syncStatus === 'idle'}
		<p class="sync-status">Not synced yet.</p>
	{:else if syncStatus === 'loading'}
		<p class="sync-status" role="status">
			Syncing... (attempt {syncAttempt} of {MAX_SYNC_ATTEMPTS})
		</p>
	{:else if syncStatus === 'success'}
		<p class="sync-status success" role="status">All changes synced.</p>
	{:else}
		<p class="sync-status error" role="alert">
			Sync failed after {MAX_SYNC_ATTEMPTS} attempts. Your changes are still safe.
		</p>
		<button type="button" onclick={sync}>Try again</button>
	{/if}
</div>

<Card title="Stats">
	<TaskStats {total} {done} {left} />
	<p>Progress: {progress}%</p>
	<p>{left === 0 ? 'All done!' : `${left} tasks to go`}</p>
</Card>

<div class="clock-row">
	<label>
		<input type="checkbox" bind:checked={board.showClock} />
		Show clock
	</label>
	{#if board.showClock}
		<Clock />
	{/if}
</div>

<Card title="Tasks">
	<form method="POST" action="?/create" use:enhance class="add-form">
		<label for="new-title">New task</label>
		<input
			id="new-title"
			name="title"
			type="text"
			bind:value={newTitle}
			placeholder="What needs doing?"
			aria-invalid={createResult ? 'true' : undefined}
			aria-describedby={createResult ? 'new-title-error' : undefined}
		/>
		<div class="add-row">
			<select name="priority" bind:value={newPriority} aria-label="Priority">
				<option value="high">High</option>
				<option value="medium">Medium</option>
				<option value="low">Low</option>
			</select>
			<input
				type="date"
				name="dueDate"
				bind:value={newDueDate}
				aria-label="Due date (optional)"
				aria-describedby={createResult ? 'new-title-error' : undefined}
			/>
			<button type="submit">Add task</button>
		</div>
		{#if createResult}
			<p id="new-title-error" class="form-error" role="alert">{createResult.error}</p>
		{/if}
	</form>

	<div class="search">
		<SearchBox bind:value={board.search} onClear={() => board.clearSearch()} />
	</div>

	<div class="filters">
		<button class:active={board.filter === 'all'} onclick={() => board.setFilter('all')}>
			All
		</button>
		<button class:active={board.filter === 'open'} onclick={() => board.setFilter('open')}>
			Open
		</button>
		<button class:active={board.filter === 'done'} onclick={() => board.setFilter('done')}>
			Done
		</button>
	</div>

	{#if selectedTask}
		<p class="selection">Selected: <strong>{selectedTask.title}</strong></p>
	{/if}

	{#if tasks.length === 0}
		<p>No tasks yet</p>
	{:else if visibleTasks.length === 0}
		<p>
			{board.search.trim()
				? `No tasks match "${board.search.trim()}"`
				: 'No tasks found for this filter'}
		</p>
	{:else}
		<ul>
			{#each visibleTasks as task (task.id)}
				<TaskItem {task} selected={selectedId === task.id} onSelect={selectTask} />
			{/each}
		</ul>
	{/if}
</Card>

<style>
	h1 {
		margin: 0 0 0.25rem;
		font-size: 1.6rem;
	}

	p {
		color: var(--color-muted);
	}

	button {
		padding: 0.45rem 0.8rem;
		border: 1px solid var(--color-border);
		border-radius: 0.4rem;
		background: var(--color-surface);
		color: var(--color-text);
		font: inherit;
		cursor: pointer;
	}

	button:hover {
		border-color: var(--color-accent);
	}

	button:disabled {
		opacity: 0.6;
		cursor: progress;
	}

	.refresh-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 1rem;
		margin: 0 0 1rem;
	}

	.sync-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 1rem;
		margin: 0 0 1rem;
	}

	.sync-status {
		margin: 0;
		font-size: 0.9rem;
	}

	.sync-status.success {
		color: var(--priority-low);
	}

	.sync-status.error {
		color: var(--priority-high);
	}

	.widget-fallback {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 1rem;
		padding: 0.75rem 1rem;
		margin: 0 0 1rem;
		border: 1px solid var(--priority-high);
		border-radius: var(--radius);
		background: var(--color-surface);
	}

	.widget-fallback p {
		margin: 0;
		color: var(--priority-high);
		font-weight: 600;
	}

	:global(.dark) .widget-fallback p {
		color: #ff9b93;
	}

	.refresh-row button {
		min-height: 2.5rem;
		font-weight: 600;
	}

	.loaded {
		margin: 0;
		font-variant-numeric: tabular-nums;
	}

	ul {
		list-style: none;
		padding: 0;
		margin: 0;
	}

	.add-form {
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
		margin-bottom: 0.85rem;
	}

	.add-form label {
		color: var(--color-muted);
		font-size: 0.85rem;
		font-weight: 600;
	}

	.add-form input,
	.add-form select {
		padding: 0.45rem 0.6rem;
		border: 1px solid var(--color-border);
		border-radius: 0.4rem;
		background: var(--color-surface);
		color: var(--color-text);
		font: inherit;
	}

	.add-form input:focus-visible,
	.add-form select:focus-visible {
		outline: 2px solid var(--color-accent);
		outline-offset: 1px;
	}

	.add-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	.add-row select {
		flex: 1 1 7rem;
	}

	.add-row input[type='date'] {
		flex: 1 1 9rem;
		min-width: 0;
	}

	.form-error {
		margin: 0;
		color: var(--priority-high);
		font-size: 0.85rem;
	}

	.search {
		margin-bottom: 0.75rem;
	}

	.selection {
		margin: 0 0 0.5rem;
		font-size: 0.9rem;
	}

	.selection strong {
		color: var(--color-text);
		font-weight: 600;
	}

	.clock-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 1rem;
		margin: 0 0 1rem;
	}

	.clock-row label {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		color: var(--color-muted);
		font-size: 0.9rem;
		cursor: pointer;
	}

	.clock-row input[type='checkbox'] {
		accent-color: var(--color-accent);
	}

	.filters {
		display: flex;
		gap: 0.25rem;
		margin-bottom: 0.5rem;
	}

	.filters button.active {
		background: var(--color-accent);
		color: var(--color-accent-contrast);
		border-color: var(--color-accent);
	}

	@media (max-width: 600px) {
		.filters {
			flex-wrap: wrap;
		}
	}
</style>
