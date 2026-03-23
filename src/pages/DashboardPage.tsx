import { AlertTriangle, CalendarDays, CircleDollarSign, Clock3, TrendingUp } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { Card } from '@/components/ui/card'
import { AppointmentCard } from '@/components/AppointmentCard'
import { useAuth } from '@/hooks/useAuth'
import { useBusiness } from '@/hooks/useBusiness'
import { useAppointments } from '@/hooks/useAppointments'
import { supabase } from '@/lib/supabase'

export default function DashboardPage() {
  const { user } = useAuth()
  const { business } = useBusiness(user?.id)

  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const end = new Date()
  end.setHours(23, 59, 59, 999)

  const { appointments } = useAppointments(business.data?.id, {
    start: start.toISOString(),
    end: end.toISOString(),
    status: 'all',
  })

  const remindersQuery = useQuery({
    queryKey: ['dashboard-pending-reminders', business.data?.id],
    enabled: !!business.data?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('reminders')
        .select('*')
        .gte('scheduled_at', new Date().toISOString())
        .in('status', ['pending', 'queued'])
        .limit(20)
      if (error) throw error
      return data ?? []
    },
  })

  const activityQuery = useQuery({
    queryKey: ['dashboard-activity', business.data?.id],
    enabled: !!business.data?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('appointments')
        .select('id,status,start_time,client:clients(name)')
        .eq('business_id', business.data?.id)
        .order('updated_at', { ascending: false })
        .limit(8)
      if (error) throw error
      return data ?? []
    },
  })

  const allAppointments = appointments.data ?? []
  const showRate = allAppointments.length
    ? Math.round((allAppointments.filter((a) => !['no-show', 'cancelled'].includes(a.status)).length / allAppointments.length) * 100)
    : 0
  const highRisk = allAppointments.filter((a) => a.client?.risk_score === 'high')
  const pendingReminders = remindersQuery.data?.length ?? 0
  const revenueSaved = allAppointments.filter((a) => a.status !== 'no-show').length * 75

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-3xl font-bold'>Dashboard</h1>
        <p className='text-sm text-slate-500'>Monitor no-show risk, reminders, and today’s appointment flow.</p>
      </div>

      <div className='grid gap-4 md:grid-cols-2 xl:grid-cols-4'>
        <Card><p className='text-sm text-slate-500'>Appointments today</p><div className='mt-2 flex items-center justify-between'><p className='text-3xl font-bold'>{allAppointments.length}</p><CalendarDays className='h-5 w-5 text-indigo-500' /></div></Card>
        <Card><p className='text-sm text-slate-500'>Show rate</p><div className='mt-2 flex items-center justify-between'><p className='text-3xl font-bold'>{showRate}%</p><TrendingUp className='h-5 w-5 text-emerald-500' /></div></Card>
        <Card><p className='text-sm text-slate-500'>Revenue saved</p><div className='mt-2 flex items-center justify-between'><p className='text-3xl font-bold'>${revenueSaved}</p><CircleDollarSign className='h-5 w-5 text-green-500' /></div></Card>
        <Card><p className='text-sm text-slate-500'>Pending reminders</p><div className='mt-2 flex items-center justify-between'><p className='text-3xl font-bold'>{pendingReminders}</p><Clock3 className='h-5 w-5 text-amber-500' /></div></Card>
      </div>

      <div className='grid gap-4 lg:grid-cols-3'>
        <section className='space-y-3 lg:col-span-2'>
          <h2 className='text-xl font-semibold'>Today’s appointments</h2>
          {allAppointments.length === 0 ? (
            <Card><p className='text-sm text-slate-500'>No appointments scheduled for today.</p></Card>
          ) : (
            allAppointments.map((appointment) => <AppointmentCard key={appointment.id} appointment={appointment} />)
          )}
        </section>

        <section className='space-y-3'>
          <h2 className='text-xl font-semibold'>Risk alerts</h2>
          {highRisk.length === 0 ? (
            <Card><p className='text-sm text-slate-500'>No high-risk appointments flagged today.</p></Card>
          ) : (
            highRisk.map((appt) => (
              <Card key={appt.id} className='border-red-200 dark:border-red-500/40'>
                <div className='flex items-start gap-2'>
                  <AlertTriangle className='mt-0.5 h-4 w-4 text-red-500' />
                  <div>
                    <p className='font-semibold'>{appt.client?.name}</p>
                    <p className='text-sm text-slate-500'>{appt.service_type} · {new Date(appt.start_time).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}</p>
                  </div>
                </div>
              </Card>
            ))
          )}
        </section>
      </div>

      <section className='space-y-3'>
        <h2 className='text-xl font-semibold'>Recent activity</h2>
        <Card className='space-y-3'>
          {(activityQuery.data ?? []).map((item: any) => (
            <div key={item.id} className='flex items-center justify-between border-b border-slate-100 pb-2 last:border-0 dark:border-slate-800'>
              <div>
                <p className='font-medium'>{item.client?.name ?? 'Client'} appointment updated</p>
                <p className='text-xs text-slate-500'>{new Date(item.start_time).toLocaleString()}</p>
              </div>
              <span className='rounded-full bg-slate-100 px-2 py-1 text-xs dark:bg-slate-800'>{item.status}</span>
            </div>
          ))}
        </Card>
      </section>
    </div>
  )
}
