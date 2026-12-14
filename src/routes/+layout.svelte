<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import { BoardState, setBoardState } from '../lib/state/board.svelte';
	import { ErrorManager, setErrorManager } from '../lib/state/errors.svelte';
	import { page } from '$app/state';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// The theme lives here because the whole page (header, main, footer and
	// every component inside main) is rendered from this layout.
	let dark = $state(false);

	// One shared BoardState for this layout instance. The layout wraps both the
	// header and the board page, so it is the lowest common owner: the header
	// can show the pinned count while the page and its TaskItems update the
	// same values. A page-owned state could not update the header, and a
	// module-level singleton would leak between server requests.
	const board = new BoardState();
	setBoardState(board);

	// App-level error messages (shown as toasts below). Components report
	// failures here; the layout owns the rendering.
	const errors = new ErrorManager();
	setErrorManager(errors);

	// Restore the remembered search once the client is mounted, then keep the
	// saved value in sync with what the user types.
	$effect(() => {
		board.restoreSearch();
	});

	$effect(() => {
		board.saveSearch();
	});
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="app" class:dark>
	<header>
		<div class="brand">
			<h1>Task Board</h1>
			<nav aria-label="Main">
				<a href="/" aria-current={page.url.pathname === '/' ? 'page' : undefined}>Board</a>
				<a href="/about" aria-current={page.url.pathname === '/about' ? 'page' : undefined}
					>About</a
				>
			</nav>
			<!-- Reads the same BoardState the board page and TaskItems write to. -->
			<span class="pinned-count" aria-live="polite">Pinned: {board.pinnedIds.length}</span>
		</div>
		<button type="button" class="theme-toggle" aria-pressed={dark} onclick={() => (dark = !dark)}>
			{dark ? 'Light Mode' : 'Dark Mode'}
		</button>
	</header>

	<main>
		{@render children()}
	</main>

	<footer>
		<p>Created by Shahna</p>
	</footer>

	<!-- ErrorManager toasts: small, dismissible, and outside the page flow. -->
	{#if errors.messages.length > 0}
		<div class="toasts" aria-live="polite">
			{#each errors.messages as toast (toast.id)}
				<div class="toast" role="status">
					<p>{toast.message}</p>
					<button
						type="button"
						class="toast-dismiss"
						aria-label="Dismiss notification"
						onclick={() => errors.dismiss(toast.id)}>×</button
					>
				</div>
			{/each}
		</div>
	{/if}
</div>

<style>
	:global(:root) {
		--color-bg: #f4f5f7;
		--color-surface: #fff;
		--color-border: #e2e4e9;
		--color-text: #1f2328;
		--color-muted: #6b7280;
		--color-accent: #2f6fed;
		--color-accent-contrast: #fff;
		--priority-high: #c62828;
		--priority-high-bg: #fdecea;
		--priority-medium: #c05600;
		--priority-medium-bg: #fff3e0;
		--priority-low: #2e7d32;
		--priority-low-bg: #e8f5e9;
		--radius: 0.6rem;
		--shadow: 0 1px 2px rgba(16, 24, 40, 0.06), 0 4px 12px rgba(16, 24, 40, 0.06);
	}

	:global(body) {
		margin: 0;
		background: var(--color-bg);
	}

	.app {
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		font-family: sans-serif;
		background: var(--color-bg);
		color: var(--color-text);
		color-scheme: light;
	}

	/* Dark theme: re-declare the colour tokens so every component that reads
	   them flips with the container class. */
	.app.dark {
		--color-bg: #0e1116;
		--color-surface: #171b22;
		--color-border: #2a303a;
		--color-text: #e6e9ee;
		--color-muted: #98a1ad;
		--color-accent: #6b9bff;
		--color-accent-contrast: #0b0e13;
		color-scheme: dark;
	}

	header,
	footer {
		padding: 1rem;
		background: var(--color-surface);
		border-bottom: 1px solid var(--color-border);
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}

	header h1 {
		margin: 0;
		font-size: 1.4rem;
	}

	.brand {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.5rem 1.25rem;
	}

	nav {
		display: flex;
		gap: 1rem;
	}

	nav a {
		color: var(--color-muted);
		text-decoration: none;
		font-size: 0.95rem;
	}

	nav a:hover {
		color: var(--color-accent);
	}

	nav a[aria-current='page'] {
		color: var(--color-text);
		font-weight: 600;
	}

	.pinned-count {
		color: var(--color-muted);
		font-size: 0.9rem;
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}

	.theme-toggle {
		padding: 0.45rem 0.8rem;
		border: 1px solid var(--color-border);
		border-radius: 0.4rem;
		background: var(--color-bg);
		color: var(--color-text);
		font: inherit;
		font-size: 0.9rem;
		cursor: pointer;
	}

	.theme-toggle:hover {
		border-color: var(--color-accent);
		color: var(--color-accent);
	}

	footer {
		margin-top: auto;
		border-bottom: none;
		border-top: 1px solid var(--color-border);
	}

	footer p {
		margin: 0;
		color: var(--color-muted);
		font-size: 0.9rem;
	}

	main {
		width: 100%;
		max-width: 44rem;
		margin: 0 auto;
		padding: 1rem;
		box-sizing: border-box;
	}

	.toasts {
		position: fixed;
		right: 1rem;
		bottom: 1rem;
		z-index: 10;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		max-width: min(22rem, calc(100vw - 2rem));
	}

	.toast {
		display: flex;
		align-items: flex-start;
		gap: 0.5rem;
		padding: 0.6rem 0.75rem;
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-left: 3px solid var(--priority-high);
		border-radius: 0.4rem;
		box-shadow: var(--shadow);
	}

	.toast p {
		flex: 1;
		margin: 0;
		font-size: 0.9rem;
	}

	.toast-dismiss {
		padding: 0;
		width: 1.4rem;
		height: 1.4rem;
		border: none;
		border-radius: 50%;
		background: transparent;
		color: var(--color-muted);
		font-size: 1.1rem;
		line-height: 1;
		cursor: pointer;
	}

	.toast-dismiss:hover {
		background: var(--color-border);
		color: var(--color-text);
	}
</style>
