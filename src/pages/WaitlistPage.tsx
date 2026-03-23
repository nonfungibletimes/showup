import { useState } from 'react'
import { Trash } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Select } from '@/components/ui/select'
import { useAuth } from '@/hooks/useAuth'
import { useBusiness } from '@/hooks/useBusiness'
import { useWaitlist } from '@/hooks/useWaitlist'
import { useClients } from '@/hooks/useClients'
import { toast } from 'sonner'

const timeOptions = ['Monday morning', 'Monday afternoon', 'Tuesday morning', 'Tuesday afternoon', 'Wednesday morning', 'Wednesday afternoon', 'Thursday morning', 'Thursday afternoon', 'Friday morning', 'Friday afternoon']

export default function WaitlistPage() {
  const { user } = useAuth()
  const { business } = useBusiness(user?.id)
  const { waitlist, addEntry, removeEntry, autoMatch } = useWaitlist(business.data?.id)
  const { clients } = useClients(business.data?.id)

  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ client_id: '', service_type: '', preferred_times: [] as string[], priority: 1 })

  const toggleTime = (time: string) => {
    setForm((prev) => ({
      ...prev,
      preferred_times: prev.preferred_times.includes(time)
        ? prev.preferred_times.filter((t) => t !== time)
        : [...prev.preferred_times, time],
    }))
  }

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <h1 className='text-2xl font-bold'>Waitlist</h1>
        <Button onClick={() => setOpen(true)}>Add to waitlist</Button>
      </div>

      <Card className='overflow-x-auto p-0'>
        <table className='w-full min-w-[760px] text-sm'>
          <thead className='bg-slate-50 dark:bg-slate-800/60'>
            <tr>
              <th className='p-3 text-left'>Client</th>
              <th className='p-3 text-left'>Service</th>
              <th className='p-3 text-left'>Preferred times</th>
              <th className='p-3 text-left'>Priority</th>
              <th className='p-3 text-left'>Added</th>
              <th className='p-3 text-left'>Actions</th>
            </tr>
          </thead>
          <tbody>
            {(waitlist.data ?? []).map((entry) => (
              <tr key={entry.id} className='border-t border-slate-100 dark:border-slate-800'>
                <td className='p-3 font-medium'>{(entry as any).client?.name ?? 'Unknown'}</td>
                <td className='p-3'>{entry.service_type}</td>
                <td className='p-3 text-xs'>{entry.preferred_times?.join(', ') ?? 'None'}</td>
                <td className='p-3'>{entry.priority}</td>
                <td className='p-3 text-xs'>{new Date(entry.created_at).toLocaleDateString()}</td>
                <td className='p-3'>
                  <Button className='bg-red-600 hover:bg-red-500' onClick={() => removeEntry.mutate(entry.id)}>
                    <Trash className='h-4 w-4' />
                  </Button>
                </td>
              </tr>
            ))}
            {(waitlist.data ?? []).length === 0 && (
              <tr><td colSpan={6} className='p-6 text-center text-sm text-slate-500'>No clients on the waitlist.</td></tr>
            )}
          </tbody>
        </table>
      </Card>

      <section className='space-y-3'>
        <h2 className='text-xl font-semibold'>Auto-match: recent cancellations</h2>
        {(autoMatch.data ?? []).length === 0 ? (
          <Card><p className='text-sm text-slate-500'>No cancellations to match against the waitlist.</p></Card>
        ) : (
          (autoMatch.data ?? []).map((item: any) => (
            <Card key={item.cancelled.id} className='space-y-3'>
              <p className='font-semibold text-red-600 dark:text-red-400'>
                Cancelled: {item.cancelled.service_type} at {new Date(item.cancelled.start_time).toLocaleString()}
              </p>
              {item.matches.length === 0 ? (
                <p className='text-sm text-slate-500'>No waitlist matches for this service.</p>
              ) : (
                <div className='space-y-2'>
                  {item.matches.map((match: any) => (
                    <div key={match.id} className='flex items-center justify-between rounded border border-slate-200 px-3 py-2 dark:border-slate-700'>
                      <div>
                        <p className='font-medium'>{match.client?.name}</p>
                        <p className='text-xs text-slate-500'>Preferred: {match.preferred_times?.join(', ')}</p>
                      </div>
                      <Button onClick={() => toast.success('Notification sent to ' + match.client?.name)}>Notify client</Button>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          ))
        )}
      </section>

      <Dialog open={open}>
        <div className='space-y-3'>
          <h2 className='text-xl font-semibold'>Add to waitlist</h2>
          <Select value={form.client_id} onChange={(e) => setForm((s) => ({ ...s, client_id: e.target.value }))}>
            <option value=''>Select client</option>
            {(clients.data ?? []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          <input
            className='w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800'
            placeholder='Service type'
            value={form.service_type}
            onChange={(e) => setForm((s) => ({ ...s, service_type: e.target.value }))}
          />
          <div>
            <p className='mb-2 text-sm font-medium'>Preferred times</p>
            <div className='flex flex-wrap gap-2'>
              {timeOptions.map((time) => (
                <button
                  key={time}
                  className={'rounded-full px-3 py-1 text-xs ' + (form.preferred_times.includes(time) ? 'bg-indigo-600 text-white' : 'bg-slate-100 dark:bg-slate-800')}
                  onClick={() => toggleTime(time)}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>
          <input
            type='number'
            min={1} max={10}
            className='w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800'
            value={form.priority}
            onChange={(e) => setForm((s) => ({ ...s, priority: Number(e.target.value) }))}
            placeholder='Priority (1-10)'
          />
          <div className='flex gap-2'>
            <Button onClick={() => { addEntry.mutate(form); setOpen(false) }}>Save</Button>
            <Button className='bg-slate-500 hover:bg-slate-600' onClick={() => setOpen(false)}>Cancel</Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
