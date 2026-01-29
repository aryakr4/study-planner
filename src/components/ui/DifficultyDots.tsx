'use client';

interface DifficultyDotsProps {
  level: 1 | 2 | 3 | 4 | 5;
  size?: 'sm' | 'md';
}

export function DifficultyDots({ level, size = 'sm' }: DifficultyDotsProps) {
  const dotSize = size === 'sm' ? 'w-1.5 h-1.5' : 'w-2 h-2';
  const gap = size === 'sm' ? 'gap-0.5' : 'gap-1';

  return (
    <div className={`flex items-center ${gap}`} title={`Difficulty: ${level}/5`}>
      {[1, 2, 3, 4, 5].map((dot) => (
        <span
          key={dot}
          className={`${dotSize} rounded-full transition-colors`}
          style={{
            backgroundColor: dot <= level ? 'var(--accent)' : 'var(--border)',
          }}
        />
      ))}
    </div>
  );
}
