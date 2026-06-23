import { cn } from '@/shared/lib/cn';
import { useQueue } from '../model/useQueue';

interface StatCardProps {
	label: string;
	value: number;
	dot: string;
}

function StatCard({ label, value, dot }: StatCardProps) {
	return (
		<div className='flex flex-col gap-1 rounded-xl border border-era-line bg-era-bg-1 p-4'>
			<div className='flex items-center gap-1.5'>
				<span className={cn('h-2 w-2 rounded-full', dot)} />
				<span className='text-xs text-era-fg-mute'>{label}</span>
			</div>
			<span className='text-3xl font-semibold text-era-fg tabular-nums'>
				{value}
			</span>
		</div>
	);
}

export function QueueStats() {
	const { stats } = useQueue();

	return (
		<div className='grid grid-cols-2 gap-3 lg:grid-cols-4'>
			<StatCard label='В очереди' value={stats.queued} dot='bg-era-fg-mute' />
			<StatCard label='Идёт' value={stats.running} dot='bg-era-accent' />
			<StatCard label='Готово' value={stats.done} dot='bg-emerald-500' />
			<StatCard label='Ошибка' value={stats.failed} dot='bg-red-500' />
		</div>
	);
}
