<script lang="ts">
	const TIPS = [
		'Take a two-minute break every 25 minutes.',
		'Write the smallest version of the task first.',
		'If a bug takes more than an hour, explain it out loud.',
		'Close the tabs you are not reading.',
		'Commit as soon as the tests pass.'
	];

	// Start from a fixed tip so the server and first client render match, then
	// pick a random one after mount.
	let index = $state(0);
	let broken = $state(false);

	$effect(() => {
		index = Math.floor(Math.random() * TIPS.length);
	});

	function explode(): never {
		throw new Error('TipWidget failed on purpose.');
	}
</script>

{#if broken}
	{explode()}
{/if}

<aside class="tip">
	<p class="label">Productivity tip</p>
	<p class="text">{TIPS[index]}</p>
	<div class="actions">
		<button type="button" onclick={() => (index = (index + 1) % TIPS.length)}>Next tip</button>
		<button type="button" class="break" onclick={() => (broken = true)}>Break widget</button>
	</div>
</aside>

<style>
	.tip {
		padding: 0.75rem 1rem;
		margin: 0 0 1rem;
		border: 1px dashed var(--color-border);
		border-radius: var(--radius);
		background: var(--color-surface);
	}

	.label {
		margin: 0;
		color: var(--color-muted);
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}

	.text {
		margin: 0.35rem 0 0.6rem;
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}

	button {
		padding: 0.3rem 0.6rem;
		border: 1px solid var(--color-border);
		border-radius: 0.4rem;
		background: var(--color-surface);
		color: var(--color-text);
		font: inherit;
		font-size: 0.85rem;
		cursor: pointer;
	}

	button:hover {
		border-color: var(--color-accent);
		color: var(--color-accent);
	}

	.break:hover {
		border-color: var(--priority-high);
		color: var(--priority-high);
	}
</style>
