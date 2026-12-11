<script lang="ts">
	const team = ['Shahna', 'Alex', 'Priya'];
</script>

<svelte:head>
	<title>About | Task Board</title>
</svelte:head>

<h1>About Task Board</h1>

<p>
	Task Board is a small app for keeping track of our team's tasks. You can add tasks, mark them
	done or open, filter them, and give each one a priority. The data lives in memory for now, so it
	resets when you reload the page.
</p>

<h2>Team</h2>
<ul>
	{#each team as member (member)}
		<li>{member}</li>
	{/each}
</ul>

<p><a href="/">Back to board</a></p>

<style>
	h1 {
		margin: 0 0 0.75rem;
		font-size: 1.6rem;
	}

	p {
		color: var(--color-muted);
		line-height: 1.6;
	}

	h2 {
		font-size: 1rem;
		margin: 1.5rem 0 0.5rem;
	}

	ul {
		margin: 0;
		padding-left: 1.25rem;
	}

	li {
		margin: 0.25rem 0;
	}

	a {
		color: var(--color-accent);
	}
</style>
