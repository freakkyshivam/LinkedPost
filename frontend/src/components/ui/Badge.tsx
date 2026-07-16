import { cn } from '../../lib/utils';

type BadgeVariant = 'posted' | 'pending' | 'failed' | 'default' | 'blue' | 'published' | 'draft' | 'archived' | 'scheduled';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

export function Badge({ variant = 'default', children, className }: BadgeProps) {
  const variants: Record<BadgeVariant, string> = {
    posted: 'bg-accent-emerald/10 text-accent-emerald border-accent-emerald/20',
    published: 'bg-accent-emerald/10 text-accent-emerald border-accent-emerald/20',
    pending: 'bg-accent-amber/10 text-accent-amber border-accent-amber/20',
    draft: 'bg-accent-amber/10 text-accent-amber border-accent-amber/20',
    failed: 'bg-accent-red/10 text-accent-red border-accent-red/20',
    archived: 'bg-bg-overlay text-text-muted border-border-subtle',
    scheduled: 'bg-purple-950/15 text-purple-300 border-purple-500/20',
    default: 'bg-bg-overlay text-text-secondary border-border-subtle',
    blue: 'bg-accent-blue/10 text-accent-blue-bright border-accent-blue/20',
  };

  const dots: Partial<Record<BadgeVariant, string>> = {
    posted: 'bg-accent-emerald',
    published: 'bg-accent-emerald',
    pending: 'bg-accent-amber',
    draft: 'bg-accent-amber',
    failed: 'bg-accent-red',
    archived: 'bg-text-dim',
    scheduled: 'bg-purple-400',
  };

  return (
    <span className={cn(
      'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium border',
      variants[variant],
      className
    )}>
      {dots[variant] && (
        <span className={cn('w-1.5 h-1.5 rounded-full', dots[variant])} />
      )}
      {children}
    </span>
  );
}
