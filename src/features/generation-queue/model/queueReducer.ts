import type { GenerationTask, TaskStatus } from '@/entities/generation-task';

export interface QueueState {
	tasks: GenerationTask[];
	filter: TaskStatus | 'all';
	sort: 'newest' | 'oldest';
	search: string;
	loading: boolean;
	initError: boolean;
	undoStack: GenerationTask[][];
}

export type QueueAction =
	| { type: 'INIT_START' }
	| { type: 'INIT_SUCCESS'; tasks: GenerationTask[] }
	| { type: 'INIT_ERROR' }
	| { type: 'TICK'; id: string; delta: number }
	| { type: 'TASK_COMPLETE'; id: string }
	| { type: 'TASK_FAIL'; id: string; errorMessage: string }
	| { type: 'CANCEL'; id: string }
	| { type: 'RETRY'; id: string }
	| { type: 'DELETE'; id: string }
	| { type: 'CLEAR_DONE' }
	| { type: 'RESTORE_UNDO' }
	| { type: 'SET_FILTER'; filter: QueueState['filter'] }
	| { type: 'SET_SORT'; sort: QueueState['sort'] }
	| { type: 'SET_SEARCH'; search: string }
	| { type: 'PROMOTE_QUEUED' };

export const MAX_CONCURRENT = 2;

function recalcPositions(tasks: GenerationTask[]): GenerationTask[] {
	let pos = 1;
	return tasks.map((t) => {
		if (t.status === 'queued') return { ...t, queuePosition: pos++ };
		return { ...t, queuePosition: undefined };
	});
}

function promoteQueued(tasks: GenerationTask[]): GenerationTask[] {
	const running = tasks.filter((t) => t.status === 'running').length;
	const slots = MAX_CONCURRENT - running;
	if (slots <= 0) return tasks;
	let promoted = 0;
	return tasks.map((t) => {
		if (t.status === 'queued' && promoted < slots) {
			promoted++;
			return {
				...t,
				status: 'running' as TaskStatus,
				startedAt: Date.now(),
				progress: 0,
			};
		}
		return t;
	});
}

export function queueReducer(
	state: QueueState,
	action: QueueAction,
): QueueState {
	switch (action.type) {
		case 'INIT_START':
			return { ...state, loading: true, initError: false };

		case 'INIT_SUCCESS': {
			const promoted = promoteQueued(action.tasks);
			return { ...state, loading: false, tasks: recalcPositions(promoted) };
		}

		case 'INIT_ERROR':
			return { ...state, loading: false, initError: true };

		case 'TICK': {
			const tasks = state.tasks.map((t) => {
				if (t.id !== action.id || t.status !== 'running') return t;
				return { ...t, progress: Math.min(100, t.progress + action.delta) };
			});
			return { ...state, tasks };
		}

		case 'TASK_COMPLETE': {
			const tasks = state.tasks.map((t) => {
				if (t.id !== action.id) return t;
				return {
					...t,
					status: 'done' as TaskStatus,
					progress: 100,
					finishedAt: Date.now(),
				};
			});
			return { ...state, tasks: recalcPositions(promoteQueued(tasks)) };
		}

		case 'TASK_FAIL': {
			const tasks = state.tasks.map((t) => {
				if (t.id !== action.id) return t;
				return {
					...t,
					status: 'failed' as TaskStatus,
					finishedAt: Date.now(),
					errorMessage: action.errorMessage,
				};
			});
			return { ...state, tasks: recalcPositions(promoteQueued(tasks)) };
		}

		case 'PROMOTE_QUEUED': {
			const promoted = promoteQueued(state.tasks);
			if (promoted === state.tasks) return state;
			return { ...state, tasks: recalcPositions(promoted) };
		}

		case 'CANCEL': {
			const tasks = state.tasks.map((t) => {
				if (t.id !== action.id) return t;
				if (t.status !== 'running' && t.status !== 'queued') return t;
				return { ...t, status: 'canceled' as TaskStatus };
			});
			return { ...state, tasks: recalcPositions(promoteQueued(tasks)) };
		}

		case 'RETRY': {
			const tasks = state.tasks.map((t) => {
				if (t.id !== action.id) return t;
				if (t.status !== 'failed' && t.status !== 'canceled') return t;
				return {
					...t,
					status: 'queued' as TaskStatus,
					progress: 0,
					errorMessage: undefined,
					finishedAt: undefined,
					startedAt: undefined,
					createdAt: Date.now(),
				};
			});
			return { ...state, tasks: recalcPositions(promoteQueued(tasks)) };
		}

		case 'DELETE':
			return {
				...state,
				tasks: recalcPositions(state.tasks.filter((t) => t.id !== action.id)),
			};

		case 'CLEAR_DONE': {
			const undoSnapshot = state.tasks;
			const tasks = recalcPositions(
				state.tasks.filter((t) => t.status !== 'done'),
			);
			return {
				...state,
				tasks,
				undoStack: [undoSnapshot, ...state.undoStack].slice(0, 5),
			};
		}

		case 'RESTORE_UNDO': {
			if (state.undoStack.length === 0) return state;
			const [prev, ...rest] = state.undoStack;
			return { ...state, tasks: recalcPositions(prev), undoStack: rest };
		}

		case 'SET_FILTER':
			return { ...state, filter: action.filter };

		case 'SET_SORT':
			return { ...state, sort: action.sort };

		case 'SET_SEARCH':
			return { ...state, search: action.search };

		default:
			return state;
	}
}

export const initialQueueState: QueueState = {
	tasks: [],
	filter: 'all',
	sort: 'newest',
	search: '',
	loading: true,
	initError: false,
	undoStack: [],
};
