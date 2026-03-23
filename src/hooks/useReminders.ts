import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Reminder } from '@/types'

export function useReminders(appointmentId?: string) {
  return useQuery({
    queryKey: ['reminders', appointmentId],
    enabled: !!appointmentId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('reminders')
        .select('*')
        .eq('appointment_id', appointmentId)
        .order('sequence_step', { ascending: true })
      if (error) throw error
      return (data ?? []) as Reminder[]
    },
  })
}
