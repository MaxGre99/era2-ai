export type GenType = 'text' | 'image' | 'video' | 'audio';

export type TaskStatus = 'queued' | 'running' | 'done' | 'failed' | 'canceled';

export interface GenerationTask {
	id: string;
	prompt: string;
	type: GenType;
	model: string;
	status: TaskStatus;
	progress: number;
	createdAt: number;
	startedAt?: number;
	finishedAt?: number;
	errorMessage?: string;
	credits: number;
	estimatedSeconds?: number;
	queuePosition?: number;
}
