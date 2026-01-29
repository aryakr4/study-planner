'use client';

interface CapacityBarProps {
  value: number;
  max?: number;
}

export function CapacityBar({ value, max = 480 }: CapacityBarProps) {
  const percentage = Math.min((value / max) * 100, 100);

  return (
    <div
      className="h-1.5 rounded-full w-full overflow-hidden"
      style={{ backgroundColor: 'var(--border)' }}
    >
      <div
        className="h-full rounded-full transition-all duration-200"
        style={{
          width: `${percentage}%`,
          backgroundColor: value > 0 ? 'var(--accent)' : 'transparent',
        }}
      />
    </div>
  );
}
