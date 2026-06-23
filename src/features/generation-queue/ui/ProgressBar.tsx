import { cn } from '@/shared/lib/cn';

interface ProgressBarProps {
	value: number;
	className?: string;
	slim?: boolean;
}

export function ProgressBar({ value, className, slim }: ProgressBarProps) {
	return (
		<div
			className={cn(
				'w-full rounded-full bg-era-bg-3 overflow-hidden',
				slim ? 'h-0.5' : 'h-1',
				className,
			)}
		>
			<div
				className='h-full bg-era-accent rounded-full transition-[width] duration-300 ease-out'
				style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
				role='progressbar'
				aria-valuenow={value}
				aria-valuemin={0}
				aria-valuemax={100}
			/>
		</div>
	);
}
