import { forwardRef, InputHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type = 'text', onWheel, ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      // Prevent the mouse wheel from changing the value of number inputs — a
      // common source of accidental edits (e.g. the quantity field).
      onWheel={(e) => {
        if (type === 'number') (e.currentTarget as HTMLInputElement).blur();
        onWheel?.(e);
      }}
      className={cn(
        'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';
