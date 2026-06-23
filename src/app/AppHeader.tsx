import { Link } from 'react-router-dom';
import { Search, Moon, Sun } from 'lucide-react';
import { useTheme } from './theme';

export function AppHeader() {
	const { theme, toggle } = useTheme();

	return (
		<header className='sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-era-line bg-era-bg/80 px-4 backdrop-blur-sm sm:px-6'>
			<Link
				to='/'
				className='flex items-center gap-2 font-semibold text-era-fg'
			>
				<span className='flex h-7 w-7 items-center justify-center rounded-lg bg-era-accent text-xs font-bold text-white'>
					E
				</span>
				<span>era2</span>
				<span className='text-era-fg-mute font-normal'>.ai</span>
			</Link>

			<div className='ml-auto flex items-center gap-2'>
				<button
					className='rounded-lg p-2 text-era-fg-mute hover:text-era-fg hover:bg-era-bg-3 transition-colors'
					aria-label='Поиск'
				>
					<Search size={16} />
				</button>
				<button
					onClick={toggle}
					className='rounded-lg p-2 text-era-fg-mute hover:text-era-fg hover:bg-era-bg-3 transition-colors'
					aria-label={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
					title={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
				>
					{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
				</button>
				<div className='h-7 w-7 rounded-full bg-era-accent-soft border border-era-accent/40 flex items-center justify-center text-xs font-medium text-era-accent'>
					А
				</div>
			</div>
		</header>
	);
}
