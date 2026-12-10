<script lang="ts">
	type Task = {
		id: number;
		title: string;
		done: boolean;
	};

	function createInitialTasks(): Task[] {
		return [
			{ id: 1, title: 'Set up the project', done: true },
			{ id: 2, title: 'Build the task board', done: false },
			{ id: 3, title: 'Review the first pull request', done: false }
		];
	}

	// $state makes a variable reactive: changing it re-renders the page.
	let tasks = $state<Task[]>(createInitialTasks());

	// $state is also used for the counters, since they change over time.
	let nextId = $state(4);
	let nextSampleNumber = $state(1);

	// $derived is a value computed from other reactive values;
	// it recalculates automatically whenever tasks change.
	let total = $derived(tasks.length);
	let done = $derived(tasks.filter((task) => task.done).length);
	let left = $derived(total - done);

	// Progress uses $derived (not $state) because it is purely calculated
	// from Done and Total; $derived keeps it correct automatically.
	let progress = $derived(total === 0 ? 0 : Math.round((done / total) * 100));

	// $effect runs side effects after state changes;
	// here it keeps the browser tab title in sync with "left".
	$effect(() => {
		document.title = `Task Board (${left} left)`;
	});

	function addSampleTask() {
		tasks.push({
			id: nextId++,
			title: `Sample task ${nextSampleNumber++}`,
			done: false
		});
	}

	function markFirstOpenTaskDone() {
		const task = tasks.find((task) => !task.done);
		if (task) task.done = true;
	}

	function resetTasks() {
		tasks = createInitialTasks();
		nextId = 4;
		nextSampleNumber = 1;
	}
</script>

<h1>Task Board</h1>
<p>Our team's tasks</p>

<p>Total: {total} · Done: {done} · Left: {left}</p>
<p>Progress: {progress}%</p>

<button onclick={addSampleTask}>Add sample task</button>
<button onclick={markFirstOpenTaskDone}>Mark first open task done</button>
<button onclick={resetTasks}>Reset</button>
