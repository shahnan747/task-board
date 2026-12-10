<script lang="ts">
	let { total, done, left }: { total: number; done: number; left: number } = $props();
</script>

<p>Total: {total} · Done: {done} · Left: {left}</p>
