import { PropsWithChildren } from 'react'
export function Badge({ children, className }: PropsWithChildren<{ className?: string }>) { return <span className={`inline-flex rounded-full px-2 py-1 text-xs font-medium ${className || ''}`}>{children}</span> }
