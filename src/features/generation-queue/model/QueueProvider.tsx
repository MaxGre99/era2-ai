import {
	createContext,
	useContext,
	useEffect,
	useReducer,
	useRef,
	type ReactNode,
} from 'react';
import { seedTasks, type GenerationTask } from '@/entities/generation-task';
import { QueueEngine } from './queueEngine';
import {
	queueReducer,
	initialQueueState,
	type QueueState,
	type QueueAction,
} from './queueReducer';

const STORAGE_KEY = 'era2-queue-v1';

interface QueueContextValue {
	state: QueueState;
	dispatch: (action: QueueAction) => void;
}

const QueueContext = createContext<QueueContextValue | null>(null);

function loadFromStorage(): GenerationTask[] | null {
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return null;
		const parsed: GenerationTask[] = JSON.parse(raw);
		if (!Array.isArray(parsed)) return null;
		// Reset running → queued on restore (engine is restarting)
		return parsed.map(
			(t): GenerationTask =>
				t.status === 'running' ? { ...t, status: 'queued', progress: 0 } : t,
		);
	} catch {
		return null;
	}
}

function saveToStorage(tasks: QueueState['tasks']) {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
	} catch {
		// Storage may be unavailable
	}
}

export function QueueProvider({ children }: { children: ReactNode }) {
	const [state, dispatch] = useReducer(queueReducer, initialQueueState);
	const engineRef = useRef<QueueEngine | null>(null);

	// Initialize engine once
	useEffect(() => {
		const engine = new QueueEngine(dispatch);
		engineRef.current = engine;
		return () => engine.stopAll();
	}, []);

	// Bootstrap data
	useEffect(() => {
		dispatch({ type: 'INIT_START' });
		const simulateLoad = setTimeout(() => {
			try {
				const stored = loadFromStorage();
				dispatch({ type: 'INIT_SUCCESS', tasks: stored ?? seedTasks });
			} catch {
				dispatch({ type: 'INIT_ERROR' });
			}
		}, 600);
		return () => clearTimeout(simulateLoad);
	}, []);

	// Sync engine with running tasks whenever state changes
	useEffect(() => {
		if (state.loading || !engineRef.current) return;
		const runningTasks = state.tasks.filter((t) => t.status === 'running');
		engineRef.current.syncWithState(runningTasks);
		saveToStorage(state.tasks);
	}, [state.tasks, state.loading]);

	return (
		<QueueContext.Provider value={{ state, dispatch }}>
			{children}
		</QueueContext.Provider>
	);
}

export function useQueueContext() {
	const ctx = useContext(QueueContext);
	if (!ctx)
		throw new Error('useQueueContext must be used within QueueProvider');
	return ctx;
}
