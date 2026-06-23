import { useCallback, useEffect, useRef, useState } from 'react';
import { Search, ChevronDown } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import { useQueue } from '../model/useQueue';
import type { QueueState } from '../model/queueReducer';

type FilterOption = { value: QueueState['filter']; label: string };
type SortOption = { value: QueueState['sort']; label: string };

const FILTER_OPTIONS: FilterOption[] = [
	{ value: 'all', label: 'Все' },
	{ value: 'queued', label: 'В очереди' },
	{ value: 'running', label: 'Идёт' },
	{ value: 'done', label: 'Готово' },
	{ value: 'failed', label: 'Ошибка' },
];

const SORT_OPTIONS: SortOption[] = [
	{ value: 'newest', label: 'Сначала новые' },
	{ value: 'oldest', label: 'Сначала старые' },
];

export function QueueToolbar() {
	const { filter, sort, search, setFilter, setSort, setSearch } = useQueue();
	const [localSearch, setLocalSearch] = useState(search);
	const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	const handleSearch = useCallback(
		(val: string) => {
			setLocalSearch(val);
			if (debounceRef.current) clearTimeout(debounceRef.current);
			debounceRef.current = setTimeout(() => setSearch(val), 300);
		},
		[setSearch],
	);

	useEffect(
		() => () => {
			if (debounceRef.current) clearTimeout(debounceRef.current);
		},
		[],
	);

	return (
		<div className='flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4'>
			{/* Filters */}
			<div className='flex items-center gap-1 overflow-x-auto pb-0.5 sm:pb-0 scrollbar-none'>
				{FILTER_OPTIONS.map((opt) => (
					<button
						key={opt.value}
						onClick={() => setFilter(opt.value)}
						className={cn(
							'shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-era-accent',
							filter === opt.value
								? 'bg-era-accent text-white'
								: 'text-era-fg-mute hover:text-era-fg hover:bg-era-bg-3',
						)}
					>
						{opt.label}
					</button>
				))}
			</div>

			<div className='flex items-center gap-2 sm:ml-auto'>
				{/* Search */}
				<div className='relative flex-1 sm:w-52'>
					<Search
						size={14}
						className='absolute left-3 top-1/2 -translate-y-1/2 text-era-fg-mute pointer-events-none'
					/>
					<input
						type='search'
						value={localSearch}
						onChange={(e) => handleSearch(e.target.value)}
						placeholder='Поиск…'
						className='w-full rounded-lg border border-era-line bg-era-bg-2 pl-8 pr-3 py-1.5 text-sm text-era-fg placeholder:text-era-fg-low outline-none focus:border-era-accent/60 transition-colors'
						aria-label='Поиск по задачам'
					/>
				</div>

				{/* Sort */}
				<div className='relative'>
					<select
						value={sort}
						onChange={(e) => setSort(e.target.value as QueueState['sort'])}
						className='appearance-none cursor-pointer rounded-lg border border-era-line bg-era-bg-2 pl-3 pr-8 py-1.5 text-sm text-era-fg-dim outline-none focus:border-era-accent/60 transition-colors'
						aria-label='Сортировка'
					>
						{SORT_OPTIONS.map((opt) => (
							<option key={opt.value} value={opt.value}>
								{opt.label}
							</option>
						))}
					</select>
					<ChevronDown
						size={14}
						className='pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-era-fg-mute'
					/>
				</div>
			</div>
		</div>
	);
}
