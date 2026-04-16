import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  color?: string;
  variant?: 'default' | 'outline';
  className?: string;
}

export function Badge({ children, color, variant = 'default', className }: BadgeProps) {
  if (variant === 'outline') {
    return (
      <span
        className={cn(
          'inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium border',
          className
        )}
        style={{
          color: color || '#5c6780',
          borderColor: color ? `${color}40` : '#e4e8f1',
          background: color ? `${color}10` : '#f8f9fc',
        }}
      >
        {children}
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium text-white',
        className
      )}
      style={{ background: color || '#868e96' }}
    >
      {children}
    </span>
  );
}
