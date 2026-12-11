<script lang="ts">
	import Card from '#lib/components/Card.svelte';
	import Clock from '#lib/components/Clock.svelte';
	import SearchBox from '#lib/components/SearchBox.svelte';
	import TaskItem from '#lib/components/TaskItem.svelte';
	import TaskStats from '#lib/components/TaskStats.svelte';
	import { createInitialTasks, tasks as sampleTasks } from '../lib/data/tasks';
	import type { Filter, Priority, Task } from '../lib/types';

	// $state makes a variable reactive: changing it re-renders the page.
	// It wraps the shared in-memory array, so /tasks/[id] sees the same tasks.
	let tasks = $state<Task[]>(sampleTasks);

	// $state is also used for the counters, since they change over time.
	let nextId = $state(4);
	let nextSampleNumber = $state(1);

	// $state holds what the user types, so the input and Add button stay in sync.
	let newTitle = $state('');
	let newPriority = $state<Priority>('medium');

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

	function addSampleTask() {
		tasks.push({
			id: nextId++,
			title: `Sample task ${nextSampleNumber++}`,
			done: false,
			priority: 'medium'
		});
	}

	function addTask() {
		const title = newTitle.trim();
		if (!title) return;
		tasks.push({ id: nextId++, title, done: false, priority: newPriority });
		newTitle = '';
	}

	// The form's submit event would reload the page by default,
	// so we cancel it and add the task ourselves instead.
	function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		addTask();
	}

	function toggleTask(id: number) {
		const task = tasks.find((task) => task.id === id);
		if (task) task.done = !task.done;
	}

	function deleteTask(id: number) {
		tasks = tasks.filter((task) => task.id !== id);
	}

	function markFirstOpenTaskDone() {
		const task = tasks.find((task) => !task.done);
		if (task) task.done = true;
	}

	function resetTasks() {
		// Splice the shared array instead of replacing it, so the detail route
		// still reads the same data.
		tasks.splice(0, tasks.length, ...createInitialTasks());
		nextId = 4;
		nextSampleNumber = 1;
		newPriority = 'medium';
	}
</script>

<h1>Task Board</h1>
<p>Our team's tasks</p>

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

<form onsubmit={handleSubmit}>
	<input
		bind:value={newTitle}
		maxlength={60}
		placeholder={tasks.length === 0 ? 'Add your first task' : 'Enter a task title'}
		aria-label="New task title"
	/>
	<select bind:value={newPriority} aria-label="Priority">
		<option value="high">High</option>
		<option value="medium">Medium</option>
		<option value="low">Low</option>
	</select>
	<button type="submit" disabled={!newTitle.trim()}>Add</button>
</form>
<p>characters: {newTitle.length}/60</p>

<Card title="Tasks">
	<div class="search">
		<SearchBox bind:value={search} />
	</div>

	<div class="filters">
		<button class:active={filter === 'all'} onclick={() => (filter = 'all')}>All</button>
		<button class:active={filter === 'open'} onclick={() => (filter = 'open')}>Open</button>
		<button class:active={filter === 'done'} onclick={() => (filter = 'done')}>Done</button>
	</div>

	{#if tasks.length === 0}
		<p>No tasks yet - add one above</p>
	{:else if visibleTasks.length === 0}
		<p>
			{search.trim() ? `No tasks match "${search.trim()}"` : 'No tasks found for this filter'}
		</p>
	{:else}
		<ul>
			{#each visibleTasks as task (task.id)}
				<TaskItem {task} onToggle={toggleTask} onDelete={deleteTask} />
			{/each}
		</ul>
	{/if}
</Card>

<div class="actions">
	<button onclick={addSampleTask}>Add sample task</button>
	<button onclick={markFirstOpenTaskDone}>Mark first open task done</button>
	<button onclick={resetTasks}>Reset</button>
</div>

<style>
	h1 {
		margin: 0 0 0.25rem;
		font-size: 1.6rem;
	}

	p {
		color: var(--color-muted);
	}

	form {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		align-items: center;
		margin: 1rem 0 0.25rem;
	}

	form input,
	form select {
		padding: 0.5rem 0.6rem;
		border: 1px solid var(--color-border);
		border-radius: 0.4rem;
		background: var(--color-surface);
		color: var(--color-text);
		font: inherit;
	}

	form input {
		flex: 1 1 14rem;
		min-width: 0;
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
		opacity: 0.5;
		cursor: not-allowed;
	}

	form button[type='submit'] {
		background: var(--color-accent);
		border-color: var(--color-accent);
		color: var(--color-accent-contrast);
	}

	ul {
		list-style: none;
		padding: 0;
		margin: 0;
	}

	.search {
		margin-bottom: 0.75rem;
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

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
	}

	/* Theme-specific form details; the rest of the palette comes from tokens. */
	:global(.dark) form input::placeholder {
		color: #7e8794;
	}

	:global(.dark) button:disabled {
		opacity: 0.4;
	}

	@media (max-width: 600px) {
		form {
			flex-direction: column;
			align-items: stretch;
		}

		.filters {
			flex-wrap: wrap;
		}

		.actions button {
			flex: 1 1 auto;
		}
	}
</style>
