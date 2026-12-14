<script lang="ts">
	import { page } from '$app/state';
</script>

<svelte:head>
	<title>{page.status} | Task Board</title>
</svelte:head>

<div class="error">
	<p class="status">{page.status}</p>
	<h1>{page.error?.message ?? 'Something went wrong'}</h1>
	<p>Sorry, we could not find the page you were looking for.</p>
	<p class="back"><a href="/">← Back to the board</a></p>
</div>

<style>
	.error {
		padding: 2rem 0;
		text-align: center;
	}

	.status {
		margin: 0;
		color: var(--color-accent);
		font-size: 3rem;
		font-weight: 700;
		line-height: 1;
	}

	h1 {
		margin: 0.5rem 0;
		font-size: 1.4rem;
	}

	p {
		color: var(--color-muted);
	}

	.back a {
		color: var(--color-accent);
	}
</style>
