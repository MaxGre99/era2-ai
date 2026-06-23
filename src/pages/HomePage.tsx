import { useNavigate } from 'react-router-dom';
import { Layers } from 'lucide-react';

export function HomePage() {
	const navigate = useNavigate();

	return (
		<div className='flex flex-1 flex-col items-center justify-center gap-6 px-4 text-center'>
			<div className='flex h-16 w-16 items-center justify-center rounded-2xl bg-era-accent text-white'>
				<Layers size={28} />
			</div>
			<div>
				<h1 className='text-4xl font-semibold text-era-fg'>era2.ai</h1>
				<p className='mt-2 text-era-fg-mute'>
					Агрегатор нейросетей — 90+ моделей в одной подписке
				</p>
			</div>
			<button
				onClick={() => navigate('/queue')}
				className='rounded-xl bg-era-accent px-6 py-3 text-sm font-medium text-white hover:bg-era-accent-2 transition-colors'
			>
				Открыть очередь генераций
			</button>
		</div>
	);
}
