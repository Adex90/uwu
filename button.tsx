import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost'
}

export function Button({ className, variant = 'primary', ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex min-h-11 items-center justify-center rounded-xl px-5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 disabled:pointer-events-none disabled:opacity-50',
        {
          'bg-cyan-300 text-slate-950 hover:bg-cyan-200': variant === 'primary',
          'border border-white/15 bg-white/10 text-white hover:bg-white/15': variant === 'secondary',
          'text-slate-300 hover:bg-white/10 hover:text-white': variant === 'ghost',
        },
        className,
      )}
      {...props}
    />
  )
}
