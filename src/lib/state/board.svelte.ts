import { getContext, setContext } from 'svelte';
import type { Filter } from '../types';

const SEARCH_KEY = 'task-board-search';
const BOARD_KEY = Symbol('board');

/**
 * UI state for the board, shared through context instead of living in
 * +page.svelte.
 *
 * Three separate places need the same values: the board page (search, filter,
 * clock), every TaskItem (its pin button) and the layout header (the live
 * "Pinned: N" counter). State declared inside the page cannot reach the header,
 * and a module-level singleton would be shared by every request on the server.
 * The root layout creates one instance per layout lifetime and shares it with
 * setContext, so every reader sees the same reactive values.
 */
export class BoardState {
	search = $state('');
	filter = $state<Filter>('all');
	showClock = $state(false);
	pinnedIds = $state<number[]>([]);

	setFilter(filter: Filter) {
		this.filter = filter;
	}

	togglePin(id: number) {
		this.pinnedIds = this.pinnedIds.includes(id)
			? this.pinnedIds.filter((pinnedId) => pinnedId !== id)
			: [...this.pinnedIds, id];
	}

	clearSearch() {
		this.search = '';
	}

	isPinned(id: number) {
		return this.pinnedIds.includes(id);
	}

	// The last search text is remembered in the browser. Both methods are
	// called from layout effects, so they only run on the client after mount
	// (localStorage does not exist during SSR, and reading it in the
	// constructor would cause a hydration mismatch).
	restoreSearch() {
		if (typeof localStorage === 'undefined') return;
		try {
			this.search = localStorage.getItem(SEARCH_KEY) ?? '';
		} catch {
			// Storage can be blocked (for example in private browsing).
		}
	}

	saveSearch() {
		if (typeof localStorage === 'undefined') return;
		try {
			localStorage.setItem(SEARCH_KEY, this.search);
		} catch {
			// Ignore full or blocked storage instead of breaking the board.
		}
	}
}

// Called once while the root layout initialises; setContext only works there.
export function setBoardState(board: BoardState) {
	setContext(BOARD_KEY, board);
}

// Called at the top of a component's script. getContext only works during
// component setup, before any event handler runs.
export function getBoardState(): BoardState {
	const board = getContext<BoardState | undefined>(BOARD_KEY);

	if (!board) {
		throw new Error('BoardState is missing: the root layout must provide it.');
	}

	return board;
}
