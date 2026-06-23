import { Outlet } from 'react-router-dom';
import {
	QueueProvider,
	GenerationStatusBar,
} from '@/features/generation-queue';
import { AppHeader } from './AppHeader';

export function AppLayout() {
	return (
		<QueueProvider>
			<div className='flex flex-1 flex-col'>
				<AppHeader />
				<main className='flex flex-1 flex-col'>
					<Outlet />
				</main>
			</div>
			<GenerationStatusBar />
		</QueueProvider>
	);
}
