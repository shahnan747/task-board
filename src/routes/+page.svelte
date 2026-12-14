<script lang="ts">
	import Card from '#lib/components/Card.svelte';
	import Clock from '#lib/components/Clock.svelte';
	import SearchBox from '#lib/components/SearchBox.svelte';
	import TaskItem from '#lib/components/TaskItem.svelte';
	import TaskStats from '#lib/components/TaskStats.svelte';
	import { invalidateAll } from '$app/navigation';
	import type { Filter } from '../lib/types';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	// The tasks are loaded on the server by +page.server.ts, which hands them
	// to this page as `data`. $derived keeps the list in sync with new data.
	let tasks = $derived(data.tasks);

	// $state remembers which filter button the user clicked.
	let filter = $state<Filter>('all');

	// The search text is owned by the board and passed to SearchBox with
	// bind:value, so the component clears the filter when its x is clicked.
	let search = $state('');

	// Where the saved search text lives in the browser.
	const SEARCH_KEY = 'task-board-search';

	function readSavedSearch(): string {
		// localStorage only exists in the browser, never during SSR.
		if (typeof localStorage === 'undefined') return '';
		try {
			return localStorage.getItem(SEARCH_KEY) ?? '';
		} catch {
			// Storage can be blocked (for example in private browsing).
			return '';
		}
	}

	function saveSearch(value: string) {
		if (typeof localStorage === 'undefined') return;
		try {
			localStorage.setItem(SEARCH_KEY, value);
		} catch {
			// Ignore a full or blocked storage instead of breaking the board.
		}
	}

	// On mount: restore the last search text, so the list comes back filtered.
	$effect(() => {
		search = readSavedSearch();
	});

	// Whenever search changes (typing or the clear x): save the latest value.
	$effect(() => {
		saveSearch(search);
	});

	// The clock is only mounted while this is checked.
	let showClock = $state(false);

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

	// The visible list is derived from the full tasks array, the filter and
	// the search text, so the counters above stay based on every task.
	let visibleTasks = $derived(
		tasks.filter((task) => {
			const matchesFilter =
				filter === 'all' ? true : filter === 'open' ? !task.done : task.done;
			const matchesSearch = task.title.toLowerCase().includes(search.trim().toLowerCase());
			return matchesFilter && matchesSearch;
		})
	);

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
</script>

<h1>Task Board</h1>
<p>Our team's tasks</p>

<div class="refresh-row">
	<button type="button" onclick={refresh} disabled={refreshing}>
		{refreshing ? 'Loading...' : 'Refresh'}
	</button>
	<p class="loaded" role="status">
		{refreshing ? 'Refreshing tasks...' : `Last loaded: ${loadedTime}`}
	</p>
</div>

<Card title="Stats">
	<TaskStats {total} {done} {left} />
	<p>Progress: {progress}%</p>
	<p>{left === 0 ? 'All done!' : `${left} tasks to go`}</p>
</Card>

<div class="clock-row">
	<label>
		<input type="checkbox" bind:checked={showClock} />
		Show clock
	</label>
	{#if showClock}
		<Clock />
	{/if}
</div>

<Card title="Tasks">
	<div class="search">
		<SearchBox bind:value={search} />
	</div>

	<div class="filters">
		<button class:active={filter === 'all'} onclick={() => (filter = 'all')}>All</button>
		<button class:active={filter === 'open'} onclick={() => (filter = 'open')}>Open</button>
		<button class:active={filter === 'done'} onclick={() => (filter = 'done')}>Done</button>
	</div>

	{#if selectedTask}
		<p class="selection">Selected: <strong>{selectedTask.title}</strong></p>
	{/if}

	{#if tasks.length === 0}
		<p>No tasks yet</p>
	{:else if visibleTasks.length === 0}
		<p>
			{search.trim() ? `No tasks match "${search.trim()}"` : 'No tasks found for this filter'}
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
