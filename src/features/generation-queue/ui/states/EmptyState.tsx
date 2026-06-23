import { Inbox } from 'lucide-react';

interface EmptyStateProps {
	filtered?: boolean;
}

export function EmptyState({ filtered }: EmptyStateProps) {
	return (
		<div className='flex flex-col items-center justify-center gap-3 py-20 text-center'>
			<div className='flex h-14 w-14 items-center justify-center rounded-2xl bg-era-bg-2 text-era-fg-mute'>
				<Inbox size={24} />
			</div>
			<div>
				<p className='text-sm font-medium text-era-fg-dim'>
					{filtered ? 'Ничего не найдено' : 'Очередь пуста'}
				</p>
				<p className='mt-1 text-xs text-era-fg-low'>
					{filtered
						? 'Попробуйте изменить фильтр или поисковый запрос'
						: 'Запустите генерацию, чтобы задачи появились здесь'}
				</p>
			</div>
		</div>
	);
}
