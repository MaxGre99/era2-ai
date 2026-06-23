import { describe, it, expect } from 'vitest';
import {
	queueReducer,
	initialQueueState,
	type QueueState,
} from '../queueReducer';
import type { GenerationTask } from '@/entities/generation-task';

const makeTask = (overrides: Partial<GenerationTask>): GenerationTask => ({
	id: 'test-id',
	prompt: 'Test prompt',
	type: 'image',
	model: 'Midjourney',
	status: 'queued',
	progress: 0,
	createdAt: Date.now(),
	credits: 10,
	...overrides,
});

const stateWith = (tasks: GenerationTask[]): QueueState => ({
	...initialQueueState,
	loading: false,
	tasks,
});

describe('queueReducer', () => {
	it('INIT_SUCCESS loads tasks, promotes up to MAX_CONCURRENT, recalculates positions', () => {
		// 3 queued tasks — only 2 should be promoted to running (MAX_CONCURRENT=2)
		const tasks = [
			makeTask({ id: 'a', status: 'queued', createdAt: 1 }),
			makeTask({ id: 'b', status: 'queued', createdAt: 2 }),
			makeTask({ id: 'c', status: 'queued', createdAt: 3 }),
		];
		const state = queueReducer(initialQueueState, {
			type: 'INIT_SUCCESS',
			tasks,
		});
		expect(state.loading).toBe(false);
		const running = state.tasks.filter((t) => t.status === 'running');
		const queued = state.tasks.filter((t) => t.status === 'queued');
		expect(running.length).toBe(2);
		expect(queued.length).toBe(1);
		expect(queued[0].queuePosition).toBe(1);
	});

	it('TICK increments progress for running task', () => {
		const task = makeTask({ id: 'a', status: 'running', progress: 40 });
		const state = stateWith([task]);
		const next = queueReducer(state, { type: 'TICK', id: 'a', delta: 15 });
		expect(next.tasks[0].progress).toBe(55);
	});

	it('TICK does not exceed 100', () => {
		const task = makeTask({ id: 'a', status: 'running', progress: 95 });
		const state = stateWith([task]);
		const next = queueReducer(state, { type: 'TICK', id: 'a', delta: 20 });
		expect(next.tasks[0].progress).toBe(100);
	});

	it('TICK ignores non-running task', () => {
		const task = makeTask({ id: 'a', status: 'queued', progress: 0 });
		const state = stateWith([task]);
		const next = queueReducer(state, { type: 'TICK', id: 'a', delta: 10 });
		expect(next.tasks[0].progress).toBe(0);
	});

	it('TASK_COMPLETE sets status to done and progress 100', () => {
		const task = makeTask({ id: 'a', status: 'running', progress: 90 });
		const state = stateWith([task]);
		const next = queueReducer(state, { type: 'TASK_COMPLETE', id: 'a' });
		expect(next.tasks[0].status).toBe('done');
		expect(next.tasks[0].progress).toBe(100);
		expect(next.tasks[0].finishedAt).toBeDefined();
	});

	it('TASK_FAIL sets status to failed with error message', () => {
		const task = makeTask({ id: 'a', status: 'running' });
		const state = stateWith([task]);
		const next = queueReducer(state, {
			type: 'TASK_FAIL',
			id: 'a',
			errorMessage: 'Недостаточно кредитов',
		});
		expect(next.tasks[0].status).toBe('failed');
		expect(next.tasks[0].errorMessage).toBe('Недостаточно кредитов');
	});

	it('PROMOTE_QUEUED fills up to MAX_CONCURRENT=2 slots', () => {
		const tasks = [
			makeTask({ id: 'a', status: 'queued', createdAt: 1 }),
			makeTask({ id: 'b', status: 'queued', createdAt: 2 }),
			makeTask({ id: 'c', status: 'queued', createdAt: 3 }),
		];
		const state = stateWith(tasks);
		const next = queueReducer(state, { type: 'PROMOTE_QUEUED' });
		const running = next.tasks.filter((t) => t.status === 'running');
		expect(running.length).toBe(2);
		expect(next.tasks.find((t) => t.id === 'c')?.status).toBe('queued');
	});

	it('PROMOTE_QUEUED respects existing running tasks', () => {
		const tasks = [
			makeTask({ id: 'a', status: 'running' }),
			makeTask({ id: 'b', status: 'queued', createdAt: 2 }),
			makeTask({ id: 'c', status: 'queued', createdAt: 3 }),
		];
		const state = stateWith(tasks);
		const next = queueReducer(state, { type: 'PROMOTE_QUEUED' });
		const running = next.tasks.filter((t) => t.status === 'running');
		expect(running.length).toBe(2);
	});

	it('CANCEL stops running task', () => {
		const task = makeTask({ id: 'a', status: 'running' });
		const state = stateWith([task]);
		const next = queueReducer(state, { type: 'CANCEL', id: 'a' });
		expect(next.tasks[0].status).toBe('canceled');
	});

	it('CANCEL stops queued task', () => {
		const task = makeTask({ id: 'a', status: 'queued' });
		const state = stateWith([task]);
		const next = queueReducer(state, { type: 'CANCEL', id: 'a' });
		expect(next.tasks[0].status).toBe('canceled');
	});

	it('RETRY re-queues failed task and immediately promotes when slot available', () => {
		const task = makeTask({ id: 'a', status: 'failed', errorMessage: 'err' });
		const state = stateWith([task]);
		const next = queueReducer(state, { type: 'RETRY', id: 'a' });
		// With 0 running tasks and 1 slot available, task should be promoted straight to running
		expect(next.tasks[0].status).toBe('running');
		expect(next.tasks[0].errorMessage).toBeUndefined();
		expect(next.tasks[0].progress).toBe(0);
	});

	it('RETRY stays queued when MAX_CONCURRENT slots are full', () => {
		const tasks = [
			makeTask({ id: 'r1', status: 'running' }),
			makeTask({ id: 'r2', status: 'running' }),
			makeTask({ id: 'a', status: 'failed', errorMessage: 'err' }),
		];
		const state = stateWith(tasks);
		const next = queueReducer(state, { type: 'RETRY', id: 'a' });
		expect(next.tasks.find((t) => t.id === 'a')?.status).toBe('queued');
	});

	it('DELETE removes task', () => {
		const tasks = [makeTask({ id: 'a' }), makeTask({ id: 'b' })];
		const state = stateWith(tasks);
		const next = queueReducer(state, { type: 'DELETE', id: 'a' });
		expect(next.tasks.length).toBe(1);
		expect(next.tasks[0].id).toBe('b');
	});

	it('CLEAR_DONE removes done tasks and pushes to undo stack', () => {
		const tasks = [
			makeTask({ id: 'a', status: 'done' }),
			makeTask({ id: 'b', status: 'running' }),
			makeTask({ id: 'c', status: 'done' }),
		];
		const state = stateWith(tasks);
		const next = queueReducer(state, { type: 'CLEAR_DONE' });
		expect(next.tasks.length).toBe(1);
		expect(next.tasks[0].id).toBe('b');
		expect(next.undoStack.length).toBe(1);
	});

	it('RESTORE_UNDO reverts to previous state', () => {
		const tasks = [
			makeTask({ id: 'a', status: 'done' }),
			makeTask({ id: 'b', status: 'running' }),
		];
		const state = stateWith(tasks);
		const cleared = queueReducer(state, { type: 'CLEAR_DONE' });
		const restored = queueReducer(cleared, { type: 'RESTORE_UNDO' });
		expect(restored.tasks.length).toBe(2);
	});

	it('SET_FILTER updates filter', () => {
		const state = queueReducer(initialQueueState, {
			type: 'SET_FILTER',
			filter: 'running',
		});
		expect(state.filter).toBe('running');
	});

	it('SET_SEARCH updates search', () => {
		const state = queueReducer(initialQueueState, {
			type: 'SET_SEARCH',
			search: 'cyberpunk',
		});
		expect(state.search).toBe('cyberpunk');
	});
});
