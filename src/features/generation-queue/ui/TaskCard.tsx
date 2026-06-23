import { motion } from 'framer-motion';
import type { GenerationTask } from '@/entities/generation-task';
import { cn } from '@/shared/lib/cn';
import { StatusBadge } from './StatusBadge';
import { ProgressBar } from './ProgressBar';
import { TaskActions } from './TaskActions';
import { TaskTypeIcon } from './TaskTypeIcon';
import { formatEta, formatCredits, formatDuration } from '../lib/formatEta';

interface TaskCardProps {
	task: GenerationTask;
}

export function TaskCard({ task }: TaskCardProps) {
	const isActive = task.status === 'running';

	return (
		<motion.div
			layout
			initial={{ opacity: 0, scale: 0.97 }}
			animate={{ opacity: 1, scale: 1 }}
			exit={{ opacity: 0, scale: 0.95 }}
			transition={{ duration: 0.2 }}
			className={cn(
				'rounded-xl border p-4 flex flex-col gap-3',
				'border-era-line bg-era-bg-1',
				isActive && 'border-era-accent/30',
			)}
		>
			<div className='flex items-start gap-3'>
				<TaskTypeIcon type={task.type} size='sm' />
				<div className='min-w-0 flex-1'>
					<p className='line-clamp-2 text-sm font-medium text-era-fg leading-snug'>
						{task.prompt}
					</p>
					<p className='mt-1 font-mono text-xs text-era-fg-mute'>
						{task.model}
					</p>
				</div>
			</div>

			<div className='flex flex-wrap gap-1.5 text-xs text-era-fg-mute'>
				<span>{formatCredits(task.credits)}</span>

				{task.status === 'queued' && task.queuePosition !== undefined && (
					<span>· позиция {task.queuePosition}</span>
				)}

				{task.status === 'running' && task.estimatedSeconds !== undefined && (
					<span>· {formatEta(task.estimatedSeconds)}</span>
				)}

				{task.status === 'done' && task.startedAt && task.finishedAt && (
					<span>· {formatDuration(task.startedAt, task.finishedAt)}</span>
				)}

				{task.status === 'failed' && (
					<span className='text-red-400'>· {task.errorMessage}</span>
				)}
			</div>

			{isActive && (
				<div className='flex items-center gap-2'>
					<ProgressBar value={task.progress} className='flex-1' />
					<span className='text-xs font-semibold text-era-accent tabular-nums'>
						{task.progress}%
					</span>
				</div>
			)}

			<div className='flex items-center justify-between'>
				<StatusBadge status={task.status} />
				<TaskActions task={task} compact />
			</div>
		</motion.div>
	);
}
