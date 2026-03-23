import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import type { Appointment, AppointmentStatus } from '@/types'

interface AppointmentFilters {
  start?: string
  end?: string
  status?: 'all' | AppointmentStatus
}

interface AppointmentPayload {
  client_id: string
  service_type: string
  start_time: string
  end_time: string
  status?: AppointmentStatus
  reminder_sequence_id?: string | null
  cancellation_reason?: string | null
}

export function useAppointments(businessId?: string, filters: AppointmentFilters = {}) {
  const queryClient = useQueryClient()
  const { start, end, status = 'all' } = filters

  const appointments = useQuery({
    queryKey: ['appointments', businessId, start, end, status],
    enabled: !!businessId,
    queryFn: async () => {
      let query = supabase
        .from('appointments')
        .select('*, client:clients(*)')
        .eq('business_id', businessId)
        .order('start_time', { ascending: true })

      if (start) query = query.gte('start_time', start)
      if (end) query = query.lte('start_time', end)
      if (status !== 'all') query = query.eq('status', status)

      const { data, error } = await query
      if (error) throw error
      return (data ?? []) as Appointment[]
    },
  })

  const createAppointment = useMutation({
    mutationFn: async (payload: AppointmentPayload) => {
      let sequenceId = payload.reminder_sequence_id

      if (!sequenceId) {
        const { data: defaultSequence, error: sequenceError } = await supabase
          .from('reminder_sequences')
          .select('id')
          .eq('business_id', businessId)
          .order('created_at', { ascending: true })
          .limit(1)
          .maybeSingle()

        if (sequenceError) throw sequenceError
        sequenceId = defaultSequence?.id ?? null
      }

      const { error } = await supabase.from('appointments').insert({
        ...payload,
        business_id: businessId,
        reminder_sequence_id: sequenceId,
        status: payload.status ?? 'scheduled',
      })
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Success')
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
    },
    onError: () => toast.error('Failed'),
  })

  const updateAppointment = useMutation({
    mutationFn: async ({ id, ...payload }: Partial<AppointmentPayload> & { id: string }) => {
      const { error } = await supabase.from('appointments').update(payload).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Success')
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      queryClient.invalidateQueries({ queryKey: ['appointment'] })
    },
    onError: () => toast.error('Failed'),
  })

  const updateStatus = useMutation({
    mutationFn: async ({ id, status, cancellation_reason }: { id: string; status: AppointmentStatus; cancellation_reason?: string }) => {
      const { error } = await supabase.from('appointments').update({ status, cancellation_reason: cancellation_reason ?? null }).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Success')
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
      queryClient.invalidateQueries({ queryKey: ['appointment'] })
    },
    onError: () => toast.error('Failed'),
  })

  const deleteAppointment = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('appointments').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Success')
      queryClient.invalidateQueries({ queryKey: ['appointments'] })
    },
    onError: () => toast.error('Failed'),
  })

  return {
    appointments,
    createAppointment,
    updateAppointment,
    updateStatus,
    deleteAppointment,
  }
}

export function useAppointmentById(appointmentId?: string) {
  return useQuery({
    queryKey: ['appointment', appointmentId],
    enabled: !!appointmentId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('appointments')
        .select('*, client:clients(*)')
        .eq('id', appointmentId)
        .single<Appointment>()
      if (error) throw error
      return data
    },
  })
}
