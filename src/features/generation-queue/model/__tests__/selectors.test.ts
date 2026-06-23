import { describe, it, expect } from 'vitest';
import {
	selectStats,
	selectFiltered,
	selectActiveCount,
	selectAverageProgress,
} from '../selectors';
import { initialQueueState } from '../queueReducer';
import type { GenerationTask } from '@/entities/generation-task';

const makeTask = (overrides: Partial<GenerationTask>): GenerationTask => ({
	id: 'x',
	prompt: 'Hello world',
	type: 'text',
	model: 'GPT-4o',
	status: 'queued',
	progress: 0,
	createdAt: Date.now(),
	credits: 5,
	...overrides,
});

describe('selectors', () => {
	it('selectStats counts correctly', () => {
		const tasks = [
			makeTask({ id: 'a', status: 'queued' }),
			makeTask({ id: 'b', status: 'running' }),
			makeTask({ id: 'c', status: 'done' }),
			makeTask({ id: 'd', status: 'done' }),
			makeTask({ id: 'e', status: 'failed' }),
		];
		const stats = selectStats(tasks);
		expect(stats.queued).toBe(1);
		expect(stats.running).toBe(1);
		expect(stats.done).toBe(2);
		expect(stats.failed).toBe(1);
	});

	it('selectFiltered filters by status', () => {
		const tasks = [
			makeTask({ id: 'a', status: 'running' }),
			makeTask({ id: 'b', status: 'done' }),
		];
		const state = { ...initialQueueState, tasks, filter: 'running' as const };
		expect(selectFiltered(state).length).toBe(1);
		expect(selectFiltered(state)[0].id).toBe('a');
	});

	it('selectFiltered searches by prompt', () => {
		const tasks = [
			makeTask({ id: 'a', prompt: 'cyberpunk city' }),
			makeTask({ id: 'b', prompt: 'mountain lake' }),
		];
		const state = {
			...initialQueueState,
			tasks,
			filter: 'all' as const,
			search: 'cyber',
		};
		expect(selectFiltered(state).length).toBe(1);
		expect(selectFiltered(state)[0].id).toBe('a');
	});

	it('selectFiltered sorts newest first by default', () => {
		const now = Date.now();
		const tasks = [
			makeTask({ id: 'old', createdAt: now - 1000 }),
			makeTask({ id: 'new', createdAt: now }),
		];
		const state = {
			...initialQueueState,
			tasks,
			filter: 'all' as const,
			sort: 'newest' as const,
		};
		expect(selectFiltered(state)[0].id).toBe('new');
	});

	it('selectActiveCount counts running + queued', () => {
		const tasks = [
			makeTask({ status: 'running' }),
			makeTask({ status: 'queued' }),
			makeTask({ status: 'done' }),
		];
		expect(selectActiveCount(tasks)).toBe(2);
	});

	it('selectAverageProgress averages running tasks only', () => {
		const tasks = [
			makeTask({ status: 'running', progress: 40 }),
			makeTask({ status: 'running', progress: 60 }),
			makeTask({ status: 'queued', progress: 0 }),
		];
		expect(selectAverageProgress(tasks)).toBe(50);
	});

	it('selectAverageProgress returns 0 with no running tasks', () => {
		expect(selectAverageProgress([])).toBe(0);
	});
});
