import { cn } from '../utils/cn';

interface StatusBadgeProps {
  connected: boolean;
}

export default function StatusBadge({ connected }: StatusBadgeProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 px-4 py-2 rounded-full font-semibold text-sm',
        connected
          ? 'bg-green-100 text-green-800'
          : 'bg-red-100 text-red-800'
      )}
    >
      <div
        className={cn(
          'w-2 h-2 rounded-full',
          connected ? 'bg-green-500 animate-pulse-slow' : 'bg-red-500'
        )}
      />
      {connected ? 'Live Streaming' : 'Reconnecting...'}
    </div>
  );
}
