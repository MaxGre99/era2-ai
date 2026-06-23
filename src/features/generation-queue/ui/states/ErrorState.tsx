import { AlertCircle } from 'lucide-react';
import { useQueue } from '../../model/useQueue';

export function ErrorState() {
	const { retryInit } = useQueue();

	return (
		<div className='flex flex-col items-center justify-center gap-4 py-20 text-center'>
			<div className='flex h-14 w-14 items-center justify-center rounded-2xl bg-red-900/30 text-red-400'>
				<AlertCircle size={24} />
			</div>
			<div>
				<p className='text-sm font-medium text-era-fg-dim'>
					Не удалось загрузить очередь
				</p>
				<p className='mt-1 text-xs text-era-fg-low'>
					Проверьте соединение и попробуйте снова
				</p>
			</div>
			<button
				onClick={retryInit}
				className='rounded-lg bg-era-accent px-4 py-2 text-sm font-medium text-white hover:bg-era-accent-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-era-accent'
			>
				Повторить
			</button>
		</div>
	);
}
