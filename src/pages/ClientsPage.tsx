import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Dialog } from '@/components/ui/dialog'
import { Select } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { RiskBadge } from '@/components/RiskBadge'
import { useAuth } from '@/hooks/useAuth'
import { useBusiness } from '@/hooks/useBusiness'
import { useClients } from '@/hooks/useClients'

export default function ClientsPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const { business } = useBusiness(user?.id)

  const [search, setSearch] = useState('')
  const [risk, setRisk] = useState<'all' | 'low' | 'medium' | 'high'>('all')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', phone: '', notes: '' })

  const { clients, createClient } = useClients(business.data?.id, { search, risk })
  const rows = useMemo(() => clients.data ?? [], [clients.data])

  return (
    <div className='space-y-6'>
      <div className='flex flex-wrap items-end gap-3'>
        <div className='flex-1 min-w-64'>
          <label className='mb-1 block text-sm font-medium'>Search clients</label>
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder='Name, email, or phone' />
        </div>
        <div className='w-44'>
          <label className='mb-1 block text-sm font-medium'>Risk level</label>
          <Select value={risk} onChange={(e) => setRisk(e.target.value as any)}>
            <option value='all'>All</option><option value='low'>Low</option><option value='medium'>Medium</option><option value='high'>High</option>
          </Select>
        </div>
        <Button onClick={() => setOpen(true)}>Add client</Button>
      </div>

      <Card className='overflow-x-auto p-0'>
        <table className='w-full min-w-[860px] text-sm'>
          <thead className='bg-slate-50 dark:bg-slate-800/60'>
            <tr>
              <th className='p-3 text-left'>Name</th><th className='p-3 text-left'>Email</th><th className='p-3 text-left'>Phone</th><th className='p-3 text-left'>Show rate</th><th className='p-3 text-left'>Risk</th><th className='p-3 text-left'>Total appointments</th><th className='p-3 text-left'>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((client) => (
              <tr key={client.id} className='cursor-pointer border-t border-slate-100 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/40' onClick={() => navigate(`/clients/${client.id}`)}>
                <td className='p-3 font-medium'>{client.name}</td>
                <td className='p-3'>{client.email ?? '—'}</td>
                <td className='p-3'>{client.phone ?? '—'}</td>
                <td className='p-3 w-48'><div className='space-y-1'><Progress value={client.show_rate} /><p className='text-xs text-slate-500'>{client.show_rate}%</p></div></td>
                <td className='p-3'><RiskBadge risk={client.risk_score} /></td>
                <td className='p-3'>{client.total_appointments}</td>
                <td className='p-3'><Button className='bg-slate-700 text-xs hover:bg-slate-600' onClick={(e) => { e.stopPropagation(); navigate(`/clients/${client.id}`) }}>View</Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Dialog open={open}>
        <div className='space-y-3'>
          <h2 className='text-xl font-semibold'>Add client</h2>
          <Input placeholder='Full name' value={form.name} onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))} />
          <Input placeholder='Email' value={form.email} onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))} />
          <Input placeholder='Phone' value={form.phone} onChange={(e) => setForm((s) => ({ ...s, phone: e.target.value }))} />
          <Textarea placeholder='Notes' value={form.notes} onChange={(e) => setForm((s) => ({ ...s, notes: e.target.value }))} />
          <div className='flex gap-2'>
            <Button onClick={() => createClient.mutate({ ...form, show_rate: 100 })}>Save client</Button>
            <Button className='bg-slate-500 hover:bg-slate-600' onClick={() => setOpen(false)}>Cancel</Button>
          </div>
        </div>
      </Dialog>
    </div>
  )
}
