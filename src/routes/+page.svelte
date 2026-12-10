<script lang="ts">
	type Priority = 'high' | 'medium' | 'low';
	type Filter = 'all' | 'open' | 'done';

	type Task = {
		id: number;
		title: string;
		done: boolean;
		priority: Priority;
	};

	function createInitialTasks(): Task[] {
		return [
			{ id: 1, title: 'Set up the project', done: true, priority: 'high' },
			{ id: 2, title: 'Build the task board', done: false, priority: 'medium' },
			{ id: 3, title: 'Review the first pull request', done: false, priority: 'low' }
		];
	}

	// $state makes a variable reactive: changing it re-renders the page.
	let tasks = $state<Task[]>(createInitialTasks());

	// $state is also used for the counters, since they change over time.
	let nextId = $state(4);
	let nextSampleNumber = $state(1);

	// $state holds what the user types, so the input and Add button stay in sync.
	let newTitle = $state('');
	let newPriority = $state<Priority>('medium');

	// $state remembers which filter button the user clicked.
	let filter = $state<Filter>('all');

	// $derived is a value computed from other reactive values;
	// it recalculates automatically whenever tasks change.
	let total = $derived(tasks.length);
	let done = $derived(tasks.filter((task) => task.done).length);
	let left = $derived(total - done);

	// Progress uses $derived (not $state) because it is purely calculated
	// from Done and Total; $derived keeps it correct automatically.
	let progress = $derived(total === 0 ? 0 : Math.round((done / total) * 100));

	// The visible list is derived from the full tasks array and the filter,
	// so the counters above stay based on every task, not just the shown ones.
	let visibleTasks = $derived(
		filter === 'open'
			? tasks.filter((task) => !task.done)
			: filter === 'done'
				? tasks.filter((task) => task.done)
				: tasks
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

	function deleteTask(id: number) {
		tasks = tasks.filter((task) => task.id !== id);
	}

	function markFirstOpenTaskDone() {
		const task = tasks.find((task) => !task.done);
		if (task) task.done = true;
	}

	function resetTasks() {
		tasks = createInitialTasks();
		nextId = 4;
		nextSampleNumber = 1;
		newPriority = 'medium';
	}
</script>

<h1>Task Board</h1>
<p>Our team's tasks</p>

<p>Total: {total} · Done: {done} · Left: {left}</p>
<p>Progress: {progress}%</p>
<p>{left === 0 ? 'All done!' : `${left} tasks to go`}</p>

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

<div class="filters">
	<button class:active={filter === 'all'} onclick={() => (filter = 'all')}>All</button>
	<button class:active={filter === 'open'} onclick={() => (filter = 'open')}>Open</button>
	<button class:active={filter === 'done'} onclick={() => (filter = 'done')}>Done</button>
</div>

{#if tasks.length === 0}
	<p>No tasks yet - add one above</p>
{:else if visibleTasks.length === 0}
	<p>No tasks found for this filter</p>
{:else}
	<ul>
		{#each visibleTasks as task (task.id)}
			<li>
				<input type="checkbox" bind:checked={task.done} aria-label={`Mark "${task.title}" done`} />
				<span class:done={task.done}>{task.title}</span>
				{#if task.priority === 'high'}
					<span class="priority high">! High</span>
				{:else if task.priority === 'medium'}
					<span class="priority medium">Medium</span>
				{:else}
					<span class="priority low">Low</span>
				{/if}
				<button type="button" onclick={() => deleteTask(task.id)}>Delete</button>
			</li>
		{/each}
	</ul>
{/if}

<button onclick={addSampleTask}>Add sample task</button>
<button onclick={markFirstOpenTaskDone}>Mark first open task done</button>
<button onclick={resetTasks}>Reset</button>

<style>
	ul {
		list-style: none;
		padding: 0;
	}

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

	.filters {
		display: flex;
		gap: 0.25rem;
		margin-bottom: 0.5rem;
	}

	.filters button.active {
		background: #333;
		color: #fff;
	}

	.high {
		color: #b00;
	}

	.low {
		color: #555;
	}
</style>
