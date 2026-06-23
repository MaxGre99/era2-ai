import { MessageSquare, Image, Play, Music } from 'lucide-react';
import { cn } from '@/shared/lib/cn';
import type { GenType } from '@/entities/generation-task';

const TYPE_ICON: Record<GenType, typeof Image> = {
	text: MessageSquare,
	image: Image,
	video: Play,
	audio: Music,
};

interface TaskTypeIconProps {
	type: GenType;
	size?: 'sm' | 'md';
}

export function TaskTypeIcon({ type, size = 'md' }: TaskTypeIconProps) {
	const Icon = TYPE_ICON[type];
	return (
		<div
			className={cn(
				'flex shrink-0 items-center justify-center rounded-lg',
				size === 'md' ? 'h-10 w-10' : 'h-8 w-8',
			)}
			style={{
				backgroundColor: `var(--icon-${type}-bg)`,
				color: `var(--icon-${type}-color)`,
			}}
		>
			<Icon size={size === 'md' ? 18 : 15} />
		</div>
	);
}
