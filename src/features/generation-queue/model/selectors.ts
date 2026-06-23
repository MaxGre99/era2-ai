import type { GenerationTask, TaskStatus } from '@/entities/generation-task';
import type { QueueState } from './queueReducer';

export function selectStats(tasks: GenerationTask[]) {
	return {
		queued: tasks.filter((t) => t.status === 'queued').length,
		running: tasks.filter((t) => t.status === 'running').length,
		done: tasks.filter((t) => t.status === 'done').length,
		failed: tasks.filter((t) => t.status === 'failed').length,
	};
}

export function selectFiltered(state: QueueState): GenerationTask[] {
	let result = state.tasks;

	if (state.filter !== 'all') {
		result = result.filter((t) => t.status === (state.filter as TaskStatus));
	}

	if (state.search.trim()) {
		const q = state.search.toLowerCase();
		result = result.filter(
			(t) =>
				t.prompt.toLowerCase().includes(q) || t.model.toLowerCase().includes(q),
		);
	}

	result = [...result].sort((a, b) => {
		if (state.sort === 'newest') return b.createdAt - a.createdAt;
		return a.createdAt - b.createdAt;
	});

	return result;
}

export function selectActiveCount(tasks: GenerationTask[]) {
	return tasks.filter((t) => t.status === 'running' || t.status === 'queued')
		.length;
}

export function selectAverageProgress(tasks: GenerationTask[]) {
	const active = tasks.filter((t) => t.status === 'running');
	if (active.length === 0) return 0;
	return Math.round(
		active.reduce((sum, t) => sum + t.progress, 0) / active.length,
	);
}
