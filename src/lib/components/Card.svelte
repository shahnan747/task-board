<script lang="ts">
	import type { Snippet } from 'svelte';

	let { title, children }: { title: string; children: Snippet } = $props();
</script>

<section class="card">
	<h2>{title}</h2>
	{@render children()}
</section>

<style>
	.card {
		border: 1px solid #ccc;
		border-radius: 0.5rem;
		padding: 0.75rem 1rem;
		margin-bottom: 1rem;
	}

	h2 {
		font-size: 1rem;
		margin: 0 0 0.5rem;
	}
</style>
