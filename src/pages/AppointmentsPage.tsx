import { useMemo, useState } from 'react'
import { addDays, format, isSameDay, setHours, setMinutes, startOfWeek } from 'date-fns'
import { ArrowDownUp, CalendarDays, List } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { useAuth } from '@/hooks/useAuth'
import { useBusiness } from '@/hooks/useBusiness'
import { useAppointments } from '@/hooks/useAppointments'
import { useClients } from '@/hooks/useClients'
import { useSequences } from '@/hooks/useSequences'

const statusOptions = ['all', 'scheduled', 'confirmed', 'completed', 'no-show', 'cancelled'] as const
const timeRows = Array.from({ length: 12 }).map((_, idx) => setMinutes(setHours(new Date(), idx + 8), 0))

export default function AppointmentsPage() {
  const { user } = useAuth()
  const { business } = useBusiness(user?.id)
  const [view, setView] = useState<'calendar' | 'list'>('calendar')
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<(typeof statusOptions)[number]>('all')
  const [sortBy, setSortBy] = useState<'date' | 'client' | 'status'>('date')

  const [form, setForm] = useState({ client_id: '', service_type: 'Consultation', start_time: '', end_time: '', reminder_sequence_id: '' })

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
  const weekEnd = addDays(weekStart, 6)
  const days = Array.from({ length: 7 }).map((_, idx) => addDays(weekStart, idx))

  const { appointments, createAppointment } = useAppointments(business.data?.id, {
    start: weekStart.toISOString(),
    end: addDays(weekEnd, 1).toISOString(),
    status,
  })
  const { clients } = useClients(business.data?.id)
  const { sequences } = useSequences(business.data?.id)

  const sortedAppointments = useMemo(() => {
    const data = [...(appointments.data ?? [])]
    if (sortBy === 'client') data.sort((a, b) => (a.client?.name ?? '').localeCompare(b.client?.name ?? ''))
    if (sortBy === 'status') data.sort((a, b) => a.status.localeCompare(b.status))
    if (sortBy === 'date') data.sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime())
    return data
  }, [appointments.data, sortBy])

  return (
    <div className='space-y-6'>
      <div className='flex flex-wrap items-center gap-2'>
        <Button className={view === 'calendar' ? '' : 'bg-slate-500 hover:bg-slate-600'} onClick={() => setView('calendar')}><CalendarDays className='mr-1 h-4 w-4' /> Calendar</Button>
        <Button className={view === 'list' ? '' : 'bg-slate-500 hover:bg-slate-600'} onClick={() => setView('list')}><List className='mr-1 h-4 w-4' /> List</Button>
        <Select value={status} onChange={(e) => setStatus(e.target.value as any)} className='w-52'>
          {statusOptions.map((option) => <option key={option} value={option}>{option === 'all' ? 'All statuses' : option}</option>)}
        </Select>
        <Button onClick={() => setOpen(true)}>Create appointment</Button>
      </div>

      {view === 'calendar' ? (
        <Card className='overflow-x-auto'>
          <div className='grid min-w-[860px] grid-cols-[100px_repeat(7,minmax(120px,1fr))] gap-2'>
            <div />
            {days.map((day) => <div key={day.toISOString()} className='text-center text-sm font-semibold'>{format(day, 'EEE d')}</div>)}
            {timeRows.map((row) => (
              <div key={row.toISOString()} className='contents'>
                <div className='text-xs text-slate-500'>{format(row, 'h:mm a')}</div>
                {days.map((day) => {
                  const matches = sortedAppointments.filter((appt) => {
                    const start = new Date(appt.start_time)
                    return isSameDay(start, day) && start.getHours() === row.getHours()
                  })
                  return (
                    <div key={`${row.toISOString()}-${day.toISOString()}`} className='min-h-16 rounded border border-slate-100 p-1 dark:border-slate-800'>
                      {matches.map((appt) => (
                        <Link key={appt.id} to={`/appointments/${appt.id}`} className='mb-1 block rounded bg-indigo-100 px-1 py-0.5 text-xs text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300'>
                          {format(new Date(appt.start_time), 'h:mm')} {appt.client?.name}
                        </Link>
                      ))}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <Card className='overflow-x-auto p-0'>
          <table className='w-full min-w-[900px] text-sm'>
            <thead className='bg-slate-50 dark:bg-slate-800/60'>
              <tr>
                <th className='p-3 text-left'>Date</th><th className='p-3 text-left'>Time</th><th className='p-3 text-left'>Client</th><th className='p-3 text-left'>Service</th><th className='p-3 text-left'>Status</th><th className='p-3 text-left'>Actions</th>
              </tr>
            </thead>
            <tbody>
              {sortedAppointments.map((appt) => (
                <tr key={appt.id} className='border-t border-slate-100 dark:border-slate-800'>
                  <td className='p-3'>{format(new Date(appt.start_time), 'MMM d, yyyy')}</td>
                  <td className='p-3'>{format(new Date(appt.start_time), 'h:mm a')}</td>
                  <td className='p-3'>{appt.client?.name ?? 'Unknown'}</td>
                  <td className='p-3'>{appt.service_type}</td>
                  <td className='p-3'>{appt.status}</td>
                  <td className='p-3'><Link to={`/appointments/${appt.id}`} className='text-indigo-600'>View details</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      <div className='flex items-center gap-2 text-sm text-slate-500'>
        <ArrowDownUp className='h-4 w-4' /> Sort list by
        <Select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} className='w-44'>
          <option value='date'>Date</option><option value='client'>Client</option><option value='status'>Status</option>
        </Select>
      </div>

      <Dialog open={open}>
        <div className='space-y-3'>
          <h2 className='text-xl font-semibold'>Create appointment</h2>
          <Select value={form.client_id} onChange={(e) => setForm((s) => ({ ...s, client_id: e.target.value }))}>
            <option value=''>Select client</option>
            {(clients.data ?? []).map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}
          </Select>
          <Input value={form.service_type} onChange={(e) => setForm((s) => ({ ...s, service_type: e.target.value }))} placeholder='Service type' />
          <Input type='datetime-local' value={form.start_time} onChange={(e) => setForm((s) => ({ ...s, start_time: e.target.value }))} />
          <Input type='datetime-local' value={form.end_time} onChange={(e) => setForm((s) => ({ ...s, end_time: e.target.value }))} />
          <Select value={form.reminder_sequence_id} onChange={(e) => setForm((s) => ({ ...s, reminder_sequence_id: e.target.value }))}>
            <option value=''>Default sequence</option>
            {(sequences.data ?? []).map((sequence) => <option key={sequence.id} value={sequence.id}>{sequence.name}</option>)}
          </Select>
          <div className='flex gap-2'>
            <Button onClick={() => createAppointment.mutate({ ...form, status: 'scheduled' })}>Save</Button>
            <Button className='bg-slate-500 hover:bg-slate-600' onClick={() => setOpen(false)}>Cancel</Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
