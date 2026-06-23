import { useRef, useState } from 'react';
import { X, RotateCcw, Download, MoreHorizontal, Trash2 } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import type { GenerationTask } from '@/entities/generation-task';
import { useQueue } from '../model/useQueue';

interface TaskActionsProps {
	task: GenerationTask;
	compact?: boolean;
}

export function TaskActions({ task, compact }: TaskActionsProps) {
	const { cancel, retry, remove } = useQueue();
	const [menuOpen, setMenuOpen] = useState(false);
	const menuRef = useRef<HTMLDivElement>(null);

	const iconClass = cn(
		'rounded-md transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-era-accent',
		compact ? 'p-1' : 'p-1.5',
		'text-era-fg-mute hover:text-era-fg hover:bg-era-bg-3',
	);

	return (
		<div className='flex items-center gap-1'>
			{(task.status === 'running' || task.status === 'queued') && (
				<button
					onClick={() => cancel(task.id)}
					className={iconClass}
					aria-label='Отменить'
					title='Отменить'
				>
					<X size={compact ? 14 : 16} />
				</button>
			)}

			{(task.status === 'failed' || task.status === 'canceled') && (
				<button
					onClick={() => retry(task.id)}
					className={iconClass}
					aria-label='Повторить'
					title='Повторить'
				>
					<RotateCcw size={compact ? 14 : 16} />
				</button>
			)}

			{task.status === 'done' && (
				<button
					onClick={() => {
						/* download stub */
					}}
					className={iconClass}
					aria-label='Скачать'
					title='Скачать'
				>
					<Download size={compact ? 14 : 16} />
				</button>
			)}

			<div className='relative' ref={menuRef}>
				<button
					onClick={() => setMenuOpen((v) => !v)}
					className={iconClass}
					aria-label='Действия'
					aria-expanded={menuOpen}
				>
					<MoreHorizontal size={compact ? 14 : 16} />
				</button>

				{menuOpen && (
					<>
						<div
							className='fixed inset-0 z-40'
							onClick={() => setMenuOpen(false)}
						/>
						<div className='absolute right-0 top-full mt-1 z-50 min-w-[140px] rounded-xl border border-era-line bg-era-bg-2 shadow-xl py-1'>
							{(task.status === 'failed' || task.status === 'canceled') && (
								<button
									className='flex w-full items-center gap-2 px-3 py-2 text-sm text-era-fg-dim hover:text-era-fg hover:bg-era-bg-3 transition-colors'
									onClick={() => {
										retry(task.id);
										setMenuOpen(false);
									}}
								>
									<RotateCcw size={14} />
									Повторить
								</button>
							)}
							<button
								className='flex w-full items-center gap-2 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-era-bg-3 transition-colors'
								onClick={() => {
									remove(task.id);
									setMenuOpen(false);
								}}
							>
								<Trash2 size={14} />
								Удалить
							</button>
						</div>
					</>
				)}
			</div>
		</div>
	);
}
