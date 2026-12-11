<script lang="ts">
	// null until the component is mounted, so the server-rendered placeholder
	// and the first client render match (no hydration mismatch).
	let now = $state<Date | null>(null);

	// $effect runs when the component mounts; the returned function is the
	// cleanup that Svelte calls when the component is removed.
	$effect(() => {
		console.log('[Clock] timer started');

		now = new Date();
		const timer = setInterval(() => {
			now = new Date();
		}, 1000);

		return () => {
			clearInterval(timer);
			console.log('[Clock] timer stopped');
		};
	});

	let time = $derived(now ? now.toLocaleTimeString() : '--:--:--');
</script>

<p class="clock">Current time: {time}</p>

<style>
	.clock {
		margin: 0 0 0.75rem;
		font-variant-numeric: tabular-nums;
		color: var(--color-muted);
	}
</style>
