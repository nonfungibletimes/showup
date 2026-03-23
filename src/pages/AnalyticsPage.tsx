import { useState } from 'react'
import {
  Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts'
import { Card } from '@/components/ui/card'
import { Select } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/hooks/useAuth'
import { useBusiness } from '@/hooks/useBusiness'
import { useAnalytics } from '@/hooks/useAnalytics'

export default function AnalyticsPage() {
  const { user } = useAuth()
  const { business } = useBusiness(user?.id)
  const [days, setDays] = useState(30)
  const [avgSessionPrice, setAvgSessionPrice] = useState(85)

  const analytics = useAnalytics(business.data?.id, days)
  const data = analytics.data

  const revenueSaved = data ? data.revenueSaved * avgSessionPrice : 0

  return (
    <div className='space-y-6'>
      <div className='flex flex-wrap items-end gap-4'>
        <h1 className='text-2xl font-bold flex-1'>Analytics</h1>
        <div>
          <label className='mb-1 block text-sm font-medium'>Date range</label>
          <Select value={String(days)} onChange={(e) => setDays(Number(e.target.value))}>
            <option value='7'>Last 7 days</option>
            <option value='30'>Last 30 days</option>
            <option value='90'>Last 90 days</option>
          </Select>
        </div>
        <div>
          <label className='mb-1 block text-sm font-medium'>Avg session price ($)</label>
          <Input type='number' value={avgSessionPrice} onChange={(e) => setAvgSessionPrice(Number(e.target.value))} className='w-36' />
        </div>
      </div>

      <Card className='flex items-center justify-between'>
        <div>
          <p className='text-sm text-slate-500'>Estimated revenue saved</p>
          <p className='text-4xl font-bold text-green-600 dark:text-green-400'>${revenueSaved.toLocaleString()}</p>
          <p className='text-xs text-slate-400 mt-1'>{data?.revenueSaved ?? 0} appointments × ${avgSessionPrice}</p>
        </div>
      </Card>

      <Card>
        <h2 className='mb-4 text-lg font-semibold'>Show rate trend</h2>
        <div className='h-64'>
          <ResponsiveContainer width='100%' height='100%'>
            <LineChart data={data?.showRateTrend ?? []}>
              <CartesianGrid strokeDasharray='3 3' />
              <XAxis dataKey='week' />
              <YAxis domain={[0, 100]} unit='%' />
              <Tooltip formatter={(val: number) => `${val}%`} />
              <Line type='monotone' dataKey='showRate' stroke='#4f46e5' strokeWidth={2} dot name='Show rate' />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <h2 className='mb-4 text-lg font-semibold'>No-shows by day of week</h2>
        <div className='h-64'>
          <ResponsiveContainer width='100%' height='100%'>
            <BarChart data={data?.noShowsByDayOfWeek ?? []}>
              <CartesianGrid strokeDasharray='3 3' />
              <XAxis dataKey='day' />
              <YAxis />
              <Tooltip />
              <Bar dataKey='noShows' fill='#f97316' name='No-shows' />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <h2 className='mb-4 text-lg font-semibold'>Reminder effectiveness by channel</h2>
        <div className='h-64'>
          <ResponsiveContainer width='100%' height='100%'>
            <BarChart data={data?.reminderEffectiveness ?? []}>
              <CartesianGrid strokeDasharray='3 3' />
              <XAxis dataKey='channel' />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey='sent' fill='#6366f1' name='Sent' />
              <Bar dataKey='confirmed' fill='#22c55e' name='Confirmed' />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <h2 className='mb-3 text-lg font-semibold'>Top 5 no-show clients</h2>
        <table className='w-full text-sm'>
          <thead>
            <tr className='border-b border-slate-200 dark:border-slate-700'>
              <th className='pb-2 text-left'>Client</th>
              <th className='pb-2 text-left'>No-shows</th>
              <th className='pb-2 text-left'>Total appointments</th>
            </tr>
          </thead>
          <tbody>
            {(data?.topNoShowClients ?? []).map((client: any) => (
              <tr key={client.id} className='border-b border-slate-100 dark:border-slate-800'>
                <td className='py-2'>{client.name}</td>
                <td className='py-2 text-red-600 font-medium'>{client.no_shows}</td>
                <td className='py-2'>{client.total_appointments}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  )
}
