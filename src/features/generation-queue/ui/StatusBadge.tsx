import { cn } from '@/shared/lib/cn';
import type { TaskStatus } from '@/entities/generation-task';

const STATUS_LABELS: Record<TaskStatus, string> = {
	queued: 'В очереди',
	running: 'Идёт',
	done: 'Готово',
	failed: 'Ошибка',
	canceled: 'Отменено',
};

const STATUS_VAR: Record<TaskStatus, string> = {
	queued: 'queued',
	running: 'running',
	done: 'done',
	failed: 'failed',
	canceled: 'canceled',
};

interface StatusBadgeProps {
	status: TaskStatus;
	className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
	const v = STATUS_VAR[status];
	return (
		<span
			className={cn(
				'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium border',
				className,
			)}
			style={{
				backgroundColor: `var(--status-${v}-bg)`,
				color: `var(--status-${v}-text)`,
				borderColor: `var(--status-${v}-border, transparent)`,
			}}
		>
			{STATUS_LABELS[status]}
		</span>
	);
}
