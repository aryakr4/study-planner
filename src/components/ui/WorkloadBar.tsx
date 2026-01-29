'use client';

interface WorkloadBarProps {
  planned: number;
  available: number;
  label?: string;
}

export function WorkloadBar({ planned, available, label }: WorkloadBarProps) {
  const percentage = available > 0 ? Math.min((planned / available) * 100, 100) : 0;
  const overflow = planned > available;
  const overflowAmount = overflow ? planned - available : 0;

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="space-y-2">
      {label && (
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-gray-700">{label}</span>
          <span className="text-gray-500">
            {formatTime(planned)} / {formatTime(available)}
          </span>
        </div>
      )}

      <div className="relative">
        {/* Background bar */}
        <div
          className="h-3 rounded-full w-full"
          style={{ backgroundColor: 'var(--border)' }}
        />

        {/* Filled bar */}
        <div
          className="absolute top-0 left-0 h-3 rounded-full transition-all duration-300"
          style={{
            width: `${percentage}%`,
            backgroundColor: overflow ? 'var(--heat-overflow)' : 'var(--accent)',
          }}
        />
      </div>

      {overflow && (
        <p className="text-xs flex items-center gap-1" style={{ color: 'var(--heat-overflow)' }}>
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
            />
          </svg>
          <span>{formatTime(overflowAmount)} over capacity</span>
        </p>
      )}
    </div>
  );
}
