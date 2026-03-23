import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Line, LineChart, CartesianGrid, Tooltip, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { Avatar } from '@/components/ui/avatar'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { RiskBadge } from '@/components/RiskBadge'
import { useClientById, useClients } from '@/hooks/useClients'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

const statusClasses: Record<string, string> = {
  scheduled: 'bg-blue-100 text-blue-700', confirmed: 'bg-emerald-100 text-emerald-700', completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-slate-200 text-slate-700', 'no-show': 'bg-red-100 text-red-700',
}

export default function ClientDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const clientQuery = useClientById(id)
  const { updateClient, deleteClient } = useClients(clientQuery.data?.business_id)
  const [notes, setNotes] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)

  const appointmentHistory = useQuery({
    queryKey: ['client-history', id],
    enabled: !!id,
    queryFn: async () => {
      const { data, error } = await supabase.from('appointments').select('*').eq('client_id', id).order('start_time', { ascending: false })
      if (error) throw error
      return data ?? []
    },
  })

  const chartData = useMemo(() => {
    const buckets = new Map<string, { month: string; total: number; shows: number }>()
    for (const appt of appointmentHistory.data ?? []) {
      const month = new Date(appt.start_time).toLocaleDateString([], { month: 'short', year: '2-digit' })
      const row = buckets.get(month) ?? { month, total: 0, shows: 0 }
      row.total += 1
      if (!['no-show', 'cancelled'].includes(appt.status)) row.shows += 1
      buckets.set(month, row)
    }
    return Array.from(buckets.values()).slice(0, 6).reverse().map((row) => ({ month: row.month, showRate: row.total ? Math.round((row.shows / row.total) * 100) : 0 }))
  }, [appointmentHistory.data])

  const client = clientQuery.data
  if (!client) return null

  return (
    <div className='space-y-6'>
      <Card className='flex flex-wrap items-center justify-between gap-4'>
        <div className='flex items-center gap-3'>
          <Avatar name={client.name} />
          <div>
            <h1 className='text-2xl font-bold'>{client.name}</h1>
            <p className='text-sm text-slate-500'>{client.email ?? 'No email'} · {client.phone ?? 'No phone'}</p>
          </div>
        </div>
        <Button className='bg-slate-700 hover:bg-slate-600' onClick={() => updateClient.mutate({ id: client.id, notes })}>Edit profile</Button>
      </Card>

      <div className='grid gap-4 md:grid-cols-4'>
        <Card><p className='text-sm text-slate-500'>Show rate</p><p className='text-3xl font-bold'>{client.show_rate}%</p></Card>
        <Card><p className='text-sm text-slate-500'>Total appointments</p><p className='text-3xl font-bold'>{client.total_appointments}</p></Card>
        <Card><p className='text-sm text-slate-500'>No-shows</p><p className='text-3xl font-bold'>{client.no_shows}</p></Card>
        <Card><p className='text-sm text-slate-500 mb-2'>Risk score</p><RiskBadge risk={client.risk_score} /></Card>
      </div>

      <Card>
        <h2 className='mb-3 text-lg font-semibold'>Appointment history</h2>
        <div className='space-y-2'>
          {(appointmentHistory.data ?? []).map((appointment: any) => (
            <div key={appointment.id} className='flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700'>
              <div>
                <p className='font-medium'>{appointment.service_type}</p>
                <p className='text-xs text-slate-500'>{new Date(appointment.start_time).toLocaleString()}</p>
              </div>
              <Badge className={statusClasses[appointment.status] ?? statusClasses.scheduled}>{appointment.status}</Badge>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className='mb-3 text-lg font-semibold'>Show rate trend (last 6 months)</h2>
        <div className='h-64'>
          <ResponsiveContainer width='100%' height='100%'>
            <LineChart data={chartData}><CartesianGrid strokeDasharray='3 3' /><XAxis dataKey='month' /><YAxis domain={[0, 100]} /><Tooltip /><Line type='monotone' dataKey='showRate' stroke='#4f46e5' strokeWidth={2} /></LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className='space-y-3'>
        <h2 className='text-lg font-semibold'>Notes</h2>
        <Textarea value={notes || client.notes || ''} onChange={(e) => setNotes(e.target.value)} placeholder='Store context about communication preferences, risk factors, etc.' />
        <div className='flex flex-wrap gap-2'>
          <Button onClick={() => updateClient.mutate({ id: client.id, notes })}>Save notes</Button>
          {!confirmDelete ? (
            <Button className='bg-red-600 hover:bg-red-500' onClick={() => setConfirmDelete(true)}>Delete client</Button>
          ) : (
            <>
              <Button className='bg-red-700 hover:bg-red-600' onClick={() => { deleteClient.mutate(client.id); navigate('/clients') }}>Confirm delete</Button>
              <Button className='bg-slate-500 hover:bg-slate-600' onClick={() => setConfirmDelete(false)}>Cancel</Button>
            </>
          )}
        </div>
      </Card>
    </div>
  )
}
