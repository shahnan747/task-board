<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="app">
	<header>
		<h1>Task Board</h1>
	</header>

	<main>
		{@render children()}
	</main>

	<footer>
		<p>Created by Shahna</p>
	</footer>
</div>

<style>
	.app {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		font-family: sans-serif;
	}

	header,
	footer {
		padding: 1rem;
		background: #f4f4f4;
	}

	footer {
		margin-top: auto;
	}

	main {
		padding: 1rem;
	}
</style>
