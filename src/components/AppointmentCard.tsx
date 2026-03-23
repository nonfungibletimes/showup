import { Clock3 } from 'lucide-react'
import type { Appointment } from '@/types'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { RiskBadge } from './RiskBadge'

const statusClass: Record<string, string> = {
  scheduled: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300',
  confirmed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
  completed: 'bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300',
  cancelled: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
  'no-show': 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300',
}

export function AppointmentCard({ appointment }: { appointment: Appointment }) {
  return (
    <Card className='space-y-3'>
      <div className='flex items-start justify-between gap-3'>
        <div>
          <p className='font-semibold'>{appointment.client?.name ?? 'Unknown client'}</p>
          <p className='text-sm text-slate-500 dark:text-slate-300'>{appointment.service_type}</p>
        </div>
        <RiskBadge risk={appointment.client?.risk_score ?? 'low'} />
      </div>
      <div className='flex items-center justify-between text-sm'>
        <div className='flex items-center gap-2 text-slate-600 dark:text-slate-300'>
          <Clock3 className='h-4 w-4' />
          {new Date(appointment.start_time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
        </div>
        <Badge className={`border-0 ${statusClass[appointment.status] ?? statusClass.scheduled}`}>
          {appointment.status}
        </Badge>
      </div>
    </Card>
  )
}
