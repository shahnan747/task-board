<script lang="ts">
	let {
		value = $bindable(''),
		placeholder = 'Search tasks...',
		maxLength = 40,
		// Lets the owner clear its own shared state (BoardState.clearSearch)
		// instead of only resetting the bound value.
		onClear
	}: {
		value?: string;
		placeholder?: string;
		maxLength?: number;
		onClear?: () => void;
	} = $props();
</script>

<div class="search-box">
	<input
		type="text"
		bind:value
		{placeholder}
		maxlength={maxLength}
		aria-label={placeholder}
	/>
	<button
		type="button"
		class="clear"
		onclick={() => (onClear ? onClear() : (value = ''))}
		disabled={!value}
		aria-label="Clear search"
		title="Clear search"
	>
		×
	</button>
</div>

<style>
	.search-box {
		position: relative;
		display: flex;
		align-items: center;
	}

	input {
		width: 100%;
		padding: 0.5rem 2.25rem 0.5rem 0.6rem;
		border: 1px solid var(--color-border);
		border-radius: 0.4rem;
		background: var(--color-surface);
		color: var(--color-text);
		font: inherit;
	}

	input:focus {
		outline: 2px solid var(--color-accent);
		outline-offset: 1px;
	}

	.clear {
		position: absolute;
		right: 0.35rem;
		width: 1.6rem;
		height: 1.6rem;
		display: grid;
		place-items: center;
		border: none;
		border-radius: 50%;
		background: transparent;
		color: var(--color-muted);
		font-size: 1.1rem;
		line-height: 1;
		cursor: pointer;
	}

	.clear:hover:not(:disabled) {
		background: var(--color-border);
		color: var(--color-text);
	}

	.clear:disabled {
		opacity: 0.4;
		cursor: default;
	}

	:global(.dark) input::placeholder {
		color: #7e8794;
	}
</style>
