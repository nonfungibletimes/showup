import { PropsWithChildren } from 'react'
import { cn } from '@/lib/utils'

export function Card({ children, className }: PropsWithChildren<{ className?: string }>) {
  return <div className={cn('rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900', className)}>{children}</div>
}

export function CardHeader({ children, className }: PropsWithChildren<{ className?: string }>) {
  return <div className={cn('flex flex-col space-y-1.5 pb-2', className)}>{children}</div>
}

export function CardTitle({ children, className }: PropsWithChildren<{ className?: string }>) {
  return <h3 className={cn('text-lg font-semibold leading-none tracking-tight', className)}>{children}</h3>
}

export function CardContent({ children, className }: PropsWithChildren<{ className?: string }>) {
  return <div className={cn('', className)}>{children}</div>
}

export function CardFooter({ children, className }: PropsWithChildren<{ className?: string }>) {
  return <div className={cn('flex items-center pt-2', className)}>{children}</div>
}
