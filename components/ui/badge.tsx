import * as React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'indigo' | 'teal' | 'amber' | 'rose' | 'slate';
}

const variantClasses: Record<NonNullable<BadgeProps['variant']>, string> = {
  default: 'bg-slate-100 text-slate-700',
  indigo: 'bg-indigo-50 text-indigo-700 border border-indigo-200/70',
  teal: 'bg-teal-50 text-teal-700 border border-teal-200/70',
  amber: 'bg-amber-50 text-amber-800 border border-amber-200/70',
  rose: 'bg-rose-50 text-rose-700 border border-rose-200/70',
  slate: 'bg-slate-100 text-slate-600 border border-slate-200',
};

export function Badge({ className, variant = 'default', ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        variantClasses[variant],
        className
      )}
      {...props}
    />
  );
}
