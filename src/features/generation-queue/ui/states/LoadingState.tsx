export function LoadingState() {
	return (
		<div className='flex flex-col gap-3'>
			{Array.from({ length: 5 }).map((_, i) => (
				<div
					key={i}
					className='flex items-center gap-4 rounded-xl border border-era-line bg-era-bg-1 px-4 py-3.5'
				>
					<div className='skeleton h-10 w-10 rounded-lg' />
					<div className='flex flex-1 flex-col gap-2'>
						<div className='skeleton h-4 w-3/4 rounded' />
						<div className='skeleton h-3 w-1/3 rounded' />
					</div>
					<div className='skeleton h-6 w-16 rounded-full' />
				</div>
			))}
		</div>
	);
}
