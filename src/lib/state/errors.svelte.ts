import { getContext, setContext } from 'svelte';

export type ErrorToast = {
	id: number;
	message: string;
};

const ERRORS_KEY = Symbol('errors');

/**
 * A small list of app-level error messages. One instance lives in the root
 * layout (next to BoardState) so any component can report a failure while the
 * layout renders the toasts, without passing callbacks down through props.
 */
export class ErrorManager {
	messages = $state<ErrorToast[]>([]);
	// Per-instance counter, so nothing is shared between server requests.
	private nextId = 1;

	add(message: string) {
		this.messages = [...this.messages, { id: this.nextId++, message }];
	}

	// Toasts are dismissible one by one; clear() removes them all.
	dismiss(id: number) {
		this.messages = this.messages.filter((toast) => toast.id !== id);
	}

	clear() {
		this.messages = [];
	}
}

export function setErrorManager(manager: ErrorManager) {
	setContext(ERRORS_KEY, manager);
}

export function getErrorManager(): ErrorManager {
	const manager = getContext<ErrorManager | undefined>(ERRORS_KEY);

	if (!manager) {
		throw new Error('ErrorManager is missing: the root layout must provide it.');
	}

	return manager;
}
