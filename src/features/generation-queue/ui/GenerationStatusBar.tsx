import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { useQueue } from '../model/useQueue';
import { ProgressBar } from './ProgressBar';
import { TaskTypeIcon } from './TaskTypeIcon';

const ACTIVE_PLURAL = (n: number) =>
	n === 1 ? 'активна' : n < 5 ? 'активны' : 'активных';

export function GenerationStatusBar() {
	const { tasks, activeCount, avgProgress } = useQueue();
	const { pathname } = useLocation();
	const [collapsed, setCollapsed] = useState(false);

	// Not shown on the queue page itself
	if (pathname === '/queue') return null;
	if (activeCount === 0) return null;

	const activeTasks = [
		...tasks.filter((t) => t.status === 'running'),
		...tasks.filter((t) => t.status === 'queued'),
	];
	const displayTasks = activeTasks.slice(0, 3);

	const wrapperClass = cn(
		'fixed z-50 overflow-hidden rounded-2xl border border-era-accent/40 bg-era-bg-2 shadow-2xl',
		'bottom-6 right-6 w-80',
		'max-sm:bottom-0 max-sm:right-0 max-sm:left-0 max-sm:w-full max-sm:rounded-b-none max-sm:rounded-t-2xl',
	);

	// ── Single task: compact card ──────────────────────────────────────────────
	if (activeCount === 1) {
		const task = activeTasks[0];
		return (
			<AnimatePresence>
				<motion.div
					key='status-single'
					initial={{ opacity: 0, y: 16 }}
					animate={{ opacity: 1, y: 0 }}
					exit={{ opacity: 0, y: 16 }}
					transition={{ duration: 0.25 }}
					className={cn(wrapperClass, 'w-72 cursor-pointer')}
				>
					<Link to='/queue' className='flex items-center gap-3 p-3.5'>
						<TaskTypeIcon type={task.type} size='sm' />
						<div className='min-w-0 flex-1'>
							<div className='mb-1 flex items-center gap-2'>
								<p className='text-xs font-medium text-era-fg-dim'>
									{task.model}
								</p>
								{task.status === 'running' && (
									<span className='ml-auto text-xs font-semibold text-era-accent tabular-nums'>
										{task.progress}%
									</span>
								)}
								{task.status === 'queued' && (
									<span className='ml-auto text-xs text-era-fg-mute'>
										в очереди
									</span>
								)}
							</div>
							<p className='truncate text-xs text-era-fg-mute'>{task.prompt}</p>
							{task.status === 'running' && (
								<ProgressBar value={task.progress} slim className='mt-2' />
							)}
						</div>
						<ExternalLink size={14} className='shrink-0 text-era-fg-low' />
					</Link>
				</motion.div>
			</AnimatePresence>
		);
	}

	// ── Multiple tasks: expandable widget ─────────────────────────────────────
	return (
		<AnimatePresence>
			<motion.div
				key='status-multi'
				initial={{ opacity: 0, y: 16 }}
				animate={{ opacity: 1, y: 0 }}
				exit={{ opacity: 0, y: 16 }}
				transition={{ duration: 0.25 }}
				className={wrapperClass}
			>
				{/* Header — click to expand/collapse */}
				<button
					className='flex w-full items-center gap-2 px-4 py-3 hover:bg-era-bg-3 transition-colors'
					onClick={() => setCollapsed((v) => !v)}
					aria-expanded={!collapsed}
				>
					{/* Circular progress */}
					<div className='relative h-5 w-5 shrink-0'>
						<svg
							className='h-5 w-5 -rotate-90 text-era-accent'
							viewBox='0 0 20 20'
						>
							<circle
								cx='10'
								cy='10'
								r='8'
								fill='none'
								stroke='currentColor'
								strokeOpacity={0.2}
								strokeWidth='2.5'
							/>
							<circle
								cx='10'
								cy='10'
								r='8'
								fill='none'
								stroke='currentColor'
								strokeWidth='2.5'
								strokeDasharray={`${2 * Math.PI * 8}`}
								strokeDashoffset={`${2 * Math.PI * 8 * (1 - avgProgress / 100)}`}
								className='transition-all duration-500'
							/>
						</svg>
					</div>
					<div className='flex-1 text-left'>
						<p className='text-sm font-medium text-era-fg'>Генерации идут</p>
						<p className='text-xs text-era-fg-mute'>
							{activeCount} {ACTIVE_PLURAL(activeCount)} · {avgProgress}%
						</p>
					</div>
					{collapsed ? (
						<ChevronDown size={16} className='text-era-fg-mute' />
					) : (
						<ChevronUp size={16} className='text-era-fg-mute' />
					)}
				</button>

				{/* Collapsible task list */}
				<AnimatePresence>
					{!collapsed && (
						<motion.div
							initial={{ height: 0, opacity: 0 }}
							animate={{ height: 'auto', opacity: 1 }}
							exit={{ height: 0, opacity: 0 }}
							transition={{ duration: 0.2 }}
							className='overflow-hidden'
						>
							<div className='divide-y divide-era-line/50 border-t border-era-line'>
								{displayTasks.map((task) => (
									<div
										key={task.id}
										className='flex items-center gap-3 px-4 py-2.5'
									>
										<TaskTypeIcon type={task.type} size='sm' />
										<div className='min-w-0 flex-1'>
											<p className='truncate text-xs text-era-fg-dim'>
												{task.prompt}
											</p>
											{task.status === 'running' && (
												<ProgressBar
													value={task.progress}
													slim
													className='mt-1.5'
												/>
											)}
										</div>
										{task.status === 'running' ? (
											<span className='text-xs font-semibold text-era-accent tabular-nums'>
												{task.progress}%
											</span>
										) : (
											<span className='text-xs text-era-fg-mute'>
												в очереди
											</span>
										)}
									</div>
								))}
							</div>

							<Link
								to='/queue'
								className='flex w-full items-center justify-center gap-1.5 border-t border-era-line px-4 py-2.5 text-sm font-medium text-era-accent hover:bg-era-accent-soft/30 transition-colors'
							>
								Открыть очередь
								<ExternalLink size={14} />
							</Link>
						</motion.div>
					)}
				</AnimatePresence>
			</motion.div>
		</AnimatePresence>
	);
}
