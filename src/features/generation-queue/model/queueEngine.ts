import type { GenerationTask } from '@/entities/generation-task';
import type { QueueAction } from './queueReducer';

type Dispatch = (action: QueueAction) => void;

const TICK_INTERVAL_MIN = 400;
const TICK_INTERVAL_MAX = 700;
const FAIL_CHANCE = 0.15;

const SPEED_BY_TYPE: Record<GenerationTask['type'], number> = {
	text: 8,
	image: 5,
	video: 2,
	audio: 3,
};

const ERROR_MESSAGES = [
	'Недостаточно кредитов',
	'Превышено время ожидания',
	'Модель временно недоступна',
	'Внутренняя ошибка сервиса',
];

function randomBetween(min: number, max: number) {
	return Math.floor(Math.random() * (max - min + 1)) + min;
}

export class QueueEngine {
	private timers = new Map<string, ReturnType<typeof setTimeout>>();
	private dispatch: Dispatch;

	constructor(dispatch: Dispatch) {
		this.dispatch = dispatch;
	}

	stopTask(id: string) {
		const timer = this.timers.get(id);
		if (timer !== undefined) {
			clearTimeout(timer);
			this.timers.delete(id);
		}
	}

	stopAll() {
		for (const timer of this.timers.values()) clearTimeout(timer);
		this.timers.clear();
	}

	// Only manages timers — never dispatches PROMOTE_QUEUED.
	// Promotion is handled inline in the reducer (TASK_COMPLETE, TASK_FAIL, CANCEL, INIT_SUCCESS).
	syncWithState(runningTasks: GenerationTask[]) {
		const runningIds = new Set(runningTasks.map((t) => t.id));

		for (const id of this.timers.keys()) {
			if (!runningIds.has(id)) this.stopTask(id);
		}

		for (const task of runningTasks) {
			if (!this.timers.has(task.id)) this.scheduleTick(task);
		}
	}

	private scheduleTick(task: GenerationTask) {
		const interval = randomBetween(TICK_INTERVAL_MIN, TICK_INTERVAL_MAX);
		const timer = setTimeout(() => {
			this.timers.delete(task.id);

			if (Math.random() < FAIL_CHANCE) {
				const msg =
					ERROR_MESSAGES[Math.floor(Math.random() * ERROR_MESSAGES.length)];
				this.dispatch({ type: 'TASK_FAIL', id: task.id, errorMessage: msg });
				return;
			}

			const speed = SPEED_BY_TYPE[task.type];
			const delta = randomBetween(speed, speed * 2);
			const newProgress = task.progress + delta;

			if (newProgress >= 100) {
				this.dispatch({ type: 'TASK_COMPLETE', id: task.id });
			} else {
				this.dispatch({ type: 'TICK', id: task.id, delta });
				this.scheduleTick({ ...task, progress: newProgress });
			}
		}, interval);

		this.timers.set(task.id, timer);
	}
}
