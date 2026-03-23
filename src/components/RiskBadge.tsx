import { AlertTriangle, ShieldAlert, ShieldCheck } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { RiskScore } from '@/types'

const riskStyle: Record<RiskScore, { label: string; className: string; icon: React.ReactNode }> = {
  low: {
    label: 'Low risk',
    className: 'bg-green-100 text-green-800 dark:bg-green-500/15 dark:text-green-300',
    icon: <ShieldCheck className='h-3.5 w-3.5' />,
  },
  medium: {
    label: 'Medium risk',
    className: 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300',
    icon: <AlertTriangle className='h-3.5 w-3.5' />,
  },
  high: {
    label: 'High risk',
    className: 'bg-red-100 text-red-800 dark:bg-red-500/15 dark:text-red-300',
    icon: <ShieldAlert className='h-3.5 w-3.5' />,
  },
}

export function RiskBadge({ risk }: { risk: RiskScore }) {
  const style = riskStyle[risk]
  return (
    <Badge className={`inline-flex items-center gap-1.5 border-0 ${style.className}`}>
      {style.icon}
      {style.label}
    </Badge>
  )
}
