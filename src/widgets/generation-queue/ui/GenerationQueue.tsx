import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Trash2, Undo2 } from 'lucide-react';
import { useQueue } from '@/features/generation-queue';
import { QueueStats } from '@/features/generation-queue/ui/QueueStats';
import { QueueToolbar } from '@/features/generation-queue/ui/QueueToolbar';
import { TaskRow } from '@/features/generation-queue/ui/TaskRow';
import { TaskCard } from '@/features/generation-queue/ui/TaskCard';
import { EmptyState } from '@/features/generation-queue/ui/states/EmptyState';
import { LoadingState } from '@/features/generation-queue/ui/states/LoadingState';
import { ErrorState } from '@/features/generation-queue/ui/states/ErrorState';

export function GenerationQueue() {
	const {
		filtered,
		tasks,
		loading,
		initError,
		clearDone,
		undoClear,
		canUndo,
		stats,
	} = useQueue();
	const [undoVisible, setUndoVisible] = useState(false);

	const handleClearDone = () => {
		clearDone();
		setUndoVisible(true);
		setTimeout(() => setUndoVisible(false), 5000);
	};

	const isEmpty = tasks.length === 0;
	const isFilteredEmpty = filtered.length === 0 && !isEmpty;

	return (
		<div className='mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:px-8'>
			{/* Header */}
			<div className='mb-6 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between'>
				<div>
					<h1 className='text-2xl font-semibold text-era-fg sm:text-3xl'>
						Очередь генераций
					</h1>
					<p className='mt-1 text-sm text-era-fg-mute'>
						Все ваши задачи в реальном времени
					</p>
				</div>
				{stats.done > 0 && (
					<button
						onClick={handleClearDone}
						className='flex items-center gap-2 self-start rounded-lg border border-era-line bg-era-bg-2 px-4 py-2 text-sm text-era-fg-dim hover:text-era-fg hover:bg-era-bg-3 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-era-accent'
					>
						<Trash2 size={14} />
						Очистить готовые
					</button>
				)}
			</div>

			{/* Undo toast */}
			<AnimatePresence>
				{undoVisible && canUndo && (
					<motion.div
						initial={{ opacity: 0, y: -8 }}
						animate={{ opacity: 1, y: 0 }}
						exit={{ opacity: 0, y: -8 }}
						className='mb-4 flex items-center justify-between rounded-xl border border-era-line bg-era-bg-2 px-4 py-3'
					>
						<span className='text-sm text-era-fg-dim'>
							Готовые задачи удалены
						</span>
						<button
							onClick={() => {
								undoClear();
								setUndoVisible(false);
							}}
							className='flex items-center gap-1.5 text-sm font-medium text-era-accent hover:text-era-accent-hi transition-colors'
						>
							<Undo2 size={14} />
							Отменить
						</button>
					</motion.div>
				)}
			</AnimatePresence>

			{/* Stats */}
			{!loading && !initError && (
				<div className='mb-6'>
					<QueueStats />
				</div>
			)}

			{/* Toolbar */}
			{!loading && !initError && (
				<div className='mb-4'>
					<QueueToolbar />
				</div>
			)}

			{/* Content */}
			{loading ? (
				<LoadingState />
			) : initError ? (
				<ErrorState />
			) : isEmpty ? (
				<EmptyState />
			) : isFilteredEmpty ? (
				<EmptyState filtered />
			) : (
				<>
					{/* Desktop: rows */}
					<div className='hidden md:flex flex-col gap-2'>
						<AnimatePresence mode='popLayout'>
							{filtered.map((task) => (
								<TaskRow key={task.id} task={task} />
							))}
						</AnimatePresence>
					</div>

					{/* Mobile: cards */}
					<div className='flex flex-col gap-3 md:hidden'>
						<AnimatePresence mode='popLayout'>
							{filtered.map((task) => (
								<TaskCard key={task.id} task={task} />
							))}
						</AnimatePresence>
					</div>
				</>
			)}
		</div>
	);
}
