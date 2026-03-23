import { CheckCircle2, Clock3, XCircle } from 'lucide-react'
import type { Reminder } from '@/types'

function statusMeta(status: string) {
  if (status === 'sent' || status === 'confirmed' || status === 'responded') {
    return { color: 'bg-green-500', icon: <CheckCircle2 className='h-4 w-4 text-green-600' />, label: 'Sent' }
  }
  if (status === 'failed') {
    return { color: 'bg-red-500', icon: <XCircle className='h-4 w-4 text-red-600' />, label: 'Failed' }
  }
  return { color: 'bg-slate-400', icon: <Clock3 className='h-4 w-4 text-slate-500' />, label: 'Pending' }
}

export function ReminderTimeline({ reminders }: { reminders: Reminder[] }) {
  if (!reminders.length) {
    return <p className='text-sm text-slate-500'>No reminders scheduled for this appointment yet.</p>
  }

  return (
    <div className='space-y-4'>
      {reminders.map((reminder, index) => {
        const meta = statusMeta(reminder.status)
        return (
          <div key={reminder.id} className='relative flex gap-3'>
            <div className='relative flex flex-col items-center'>
              <span className={`mt-1 h-2.5 w-2.5 rounded-full ${meta.color}`} />
              {index < reminders.length - 1 && <span className='absolute top-4 h-12 w-px bg-slate-200 dark:bg-slate-700' />}
            </div>
            <div className='rounded-lg border border-slate-200 p-3 dark:border-slate-700'>
              <div className='flex items-center gap-2 text-sm font-semibold'>
                {meta.icon}
                {reminder.channel.toUpperCase()} · Step {reminder.sequence_step + 1}
              </div>
              <p className='mt-1 text-sm text-slate-600 dark:text-slate-300'>
                Scheduled: {new Date(reminder.scheduled_at).toLocaleString()}
              </p>
              <p className='text-sm text-slate-600 dark:text-slate-300'>
                {reminder.sent_at ? `Sent: ${new Date(reminder.sent_at).toLocaleString()}` : `Status: ${meta.label}`}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
