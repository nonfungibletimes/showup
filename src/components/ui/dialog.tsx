import { PropsWithChildren } from 'react'
import { cn } from '@/lib/utils'

export function Dialog({ open, onOpenChange, children }: PropsWithChildren<{ open: boolean; onOpenChange?: (open: boolean) => void }>) {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={() => onOpenChange?.(false)}>
      <div className="w-full max-w-xl rounded-xl bg-white p-6 shadow-xl dark:bg-slate-900" onClick={(e) => e.stopPropagation()}>
        {children}
      </div>
    </div>
  )
}

export function DialogContent({ children, className }: PropsWithChildren<{ className?: string }>) {
  return <div className={cn('', className)}>{children}</div>
}

export function DialogHeader({ children, className }: PropsWithChildren<{ className?: string }>) {
  return <div className={cn('mb-4', className)}>{children}</div>
}

export function DialogTitle({ children, className }: PropsWithChildren<{ className?: string }>) {
  return <h2 className={cn('text-lg font-semibold', className)}>{children}</h2>
}

export function DialogFooter({ children, className }: PropsWithChildren<{ className?: string }>) {
  return <div className={cn('flex justify-end gap-2 mt-4', className)}>{children}</div>
}
