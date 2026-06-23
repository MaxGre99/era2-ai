import { motion } from 'framer-motion';
import type { GenerationTask } from '@/entities/generation-task';
import { cn } from '@/shared/lib/cn';
import { StatusBadge } from './StatusBadge';
import { ProgressBar } from './ProgressBar';
import { TaskActions } from './TaskActions';
import { TaskTypeIcon } from './TaskTypeIcon';
import { formatEta, formatCredits, formatDuration } from '../lib/formatEta';

interface TaskRowProps {
	task: GenerationTask;
}

export function TaskRow({ task }: TaskRowProps) {
	const isActive = task.status === 'running';

	return (
		<motion.div
			layout
			initial={{ opacity: 0, y: -8 }}
			animate={{ opacity: 1, y: 0 }}
			exit={{ opacity: 0, x: -16 }}
			transition={{ duration: 0.2 }}
			className={cn(
				'group flex items-center gap-4 rounded-xl border px-4 py-3.5 transition-colors',
				'border-era-line bg-era-bg-1 hover:bg-era-bg-2',
				isActive && 'border-era-accent/30',
			)}
		>
			<TaskTypeIcon type={task.type} />

			<div className='flex min-w-0 flex-1 flex-col gap-1'>
				<p
					className='truncate text-sm font-medium text-era-fg'
					title={task.prompt}
				>
					{task.prompt}
				</p>

				<div className='flex flex-wrap items-center gap-x-2 gap-y-1'>
					<span className='font-mono text-xs text-era-fg-mute'>
						{task.model}
					</span>
					<span className='text-era-line'>·</span>
					<span className='text-xs text-era-fg-mute'>
						{formatCredits(task.credits)}
					</span>

					{task.status === 'queued' && task.queuePosition !== undefined && (
						<>
							<span className='text-era-line'>·</span>
							<span className='text-xs text-era-fg-mute'>
								позиция {task.queuePosition} в очереди
							</span>
						</>
					)}

					{task.status === 'running' && task.estimatedSeconds !== undefined && (
						<>
							<span className='text-era-line'>·</span>
							<span className='text-xs text-era-fg-mute'>
								{formatEta(task.estimatedSeconds)}
							</span>
						</>
					)}

					{task.status === 'done' && task.startedAt && task.finishedAt && (
						<>
							<span className='text-era-line'>·</span>
							<span className='text-xs text-era-fg-mute'>
								готово {formatDuration(task.startedAt, task.finishedAt)}
							</span>
						</>
					)}

					{task.status === 'failed' && (
						<>
							<span className='text-era-line'>·</span>
							<span className='text-xs text-red-400'>{task.errorMessage}</span>
						</>
					)}
				</div>

				{isActive && (
					<div className='mt-1'>
						<ProgressBar value={task.progress} />
					</div>
				)}
			</div>

			<div className='flex shrink-0 items-center gap-3'>
				{isActive && (
					<span className='text-sm font-semibold text-era-accent tabular-nums'>
						{task.progress}%
					</span>
				)}
				<StatusBadge status={task.status} />
				<TaskActions task={task} />
			</div>
		</motion.div>
	);
}
