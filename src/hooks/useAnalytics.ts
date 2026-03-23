import { useMemo } from 'react'
import { eachWeekOfInterval, endOfDay, format, startOfDay, subDays } from 'date-fns'
import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'

export function useAnalytics(businessId?: string, days = 30) {
  const start = useMemo(() => startOfDay(subDays(new Date(), days)), [days])
  const end = useMemo(() => endOfDay(new Date()), [])

  return useQuery({
    queryKey: ['analytics', businessId, days],
    enabled: !!businessId,
    queryFn: async () => {
      const { data: appointments, error: appointmentsError } = await supabase
        .from('appointments')
        .select('id,status,start_time,client_id')
        .eq('business_id', businessId)
        .gte('start_time', start.toISOString())
        .lte('start_time', end.toISOString())

      if (appointmentsError) throw appointmentsError

      const { data: reminders, error: remindersError } = await supabase
        .from('reminders')
        .select('channel,status,appointment_id')
        .in('appointment_id', (appointments ?? []).map((a) => a.id))

      if (remindersError) throw remindersError

      const { data: clients, error: clientsError } = await supabase
        .from('clients')
        .select('id,name,no_shows,total_appointments')
        .eq('business_id', businessId)

      if (clientsError) throw clientsError

      const weekBuckets = eachWeekOfInterval({ start, end }, { weekStartsOn: 1 }).map((wk) => ({
        label: format(wk, 'MMM d'),
        show: 0,
        total: 0,
      }))

      const dayMap: Record<string, number> = { Sun: 0, Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0 }

      for (const appt of appointments ?? []) {
        const weekIndex = weekBuckets.findIndex((wk, idx) => {
          const weekStart = eachWeekOfInterval({ start, end }, { weekStartsOn: 1 })[idx]
          const nextWeek = eachWeekOfInterval({ start, end }, { weekStartsOn: 1 })[idx + 1]
          const t = new Date(appt.start_time).getTime()
          return t >= weekStart.getTime() && (!nextWeek || t < nextWeek.getTime())
        })

        if (weekIndex >= 0) {
          weekBuckets[weekIndex].total += 1
          if (!['no-show', 'cancelled'].includes(appt.status)) weekBuckets[weekIndex].show += 1
        }

        if (appt.status === 'no-show') {
          dayMap[format(new Date(appt.start_time), 'EEE') as keyof typeof dayMap] += 1
        }
      }

      const reminderEffectiveness = ['sms', 'email', 'voice'].map((channel) => {
        const channelReminders = (reminders ?? []).filter((r) => r.channel === channel)
        const sent = channelReminders.filter((r) => r.status === 'sent').length
        const confirmed = channelReminders.filter((r) => r.status === 'confirmed' || r.status === 'responded').length
        return {
          channel: channel.toUpperCase(),
          sent,
          confirmed,
          rate: sent ? Math.round((confirmed / sent) * 100) : 0,
        }
      })

      const showRateTrend = weekBuckets.map((wk) => ({
        week: wk.label,
        showRate: wk.total ? Math.round((wk.show / wk.total) * 100) : 0,
      }))

      const noShowsByDayOfWeek = Object.entries(dayMap).map(([day, noShows]) => ({ day, noShows }))

      const topNoShowClients = (clients ?? [])
        .sort((a, b) => b.no_shows - a.no_shows)
        .slice(0, 5)

      const noShowsCount = (appointments ?? []).filter((a) => a.status === 'no-show').length
      const revenueSaved = ((appointments ?? []).length - noShowsCount)

      return {
        showRateTrend,
        noShowsByDayOfWeek,
        reminderEffectiveness,
        topNoShowClients,
        revenueSaved,
      }
    },
  })
}
