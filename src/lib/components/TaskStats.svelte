<script lang="ts">
	let { total, done, left }: { total: number; done: number; left: number } = $props();

	// The bar width is a computed number, so it is applied as an inline style.
	let percent = $derived(total === 0 ? 0 : Math.round((done / total) * 100));
</script>

<p class="numbers">Total: {total} · Done: {done} · Left: {left}</p>

<div
	class="bar"
	role="progressbar"
	aria-label="Tasks done"
	aria-valuemin={0}
	aria-valuemax={100}
	aria-valuenow={percent}
>
	<div class="fill" style="width: {percent}%"></div>
</div>

<style>
	.numbers {
		margin: 0 0 0.5rem;
	}

	.bar {
		height: 0.5rem;
		background: var(--color-border);
		border-radius: 999px;
		overflow: hidden;
	}

	.fill {
		height: 100%;
		background: var(--color-accent);
		border-radius: inherit;
		transition: width 0.2s ease;
	}

	/* A slightly deeper track and a soft glow read better on the dark theme. */
	:global(.dark) .bar {
		background: #2a303a;
	}

	:global(.dark) .fill {
		box-shadow: 0 0 10px rgba(107, 155, 255, 0.45);
	}
</style>
