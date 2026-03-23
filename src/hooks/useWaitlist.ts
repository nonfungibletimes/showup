import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import type { WaitlistEntry } from '@/types'

interface WaitlistPayload {
  client_id: string
  service_type: string
  preferred_times: string[]
  priority: number
}

export function useWaitlist(businessId?: string) {
  const queryClient = useQueryClient()

  const waitlist = useQuery({
    queryKey: ['waitlist', businessId],
    enabled: !!businessId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('waitlist')
        .select('*, client:clients(*)')
        .eq('business_id', businessId)
        .order('priority', { ascending: false })
        .order('created_at', { ascending: true })
      if (error) throw error
      return (data ?? []) as WaitlistEntry[]
    },
  })

  const addEntry = useMutation({
    mutationFn: async (payload: WaitlistPayload) => {
      const { error } = await supabase.from('waitlist').insert({ ...payload, business_id: businessId })
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Success')
      queryClient.invalidateQueries({ queryKey: ['waitlist'] })
    },
    onError: () => toast.error('Failed'),
  })

  const removeEntry = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('waitlist').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Success')
      queryClient.invalidateQueries({ queryKey: ['waitlist'] })
    },
    onError: () => toast.error('Failed'),
  })

  const autoMatch = useQuery({
    queryKey: ['waitlist-auto-match', businessId],
    enabled: !!businessId,
    queryFn: async () => {
      const { data: cancellations, error: cancellationError } = await supabase
        .from('appointments')
        .select('id, start_time, service_type, status, client:clients(name)')
        .eq('business_id', businessId)
        .eq('status', 'cancelled')
        .order('start_time', { ascending: false })
        .limit(10)
      if (cancellationError) throw cancellationError

      const { data: waitlistData, error: waitlistError } = await supabase
        .from('waitlist')
        .select('*, client:clients(*)')
        .eq('business_id', businessId)
        .order('priority', { ascending: false })
      if (waitlistError) throw waitlistError

      return (cancellations ?? []).map((cancelled) => ({
        cancelled,
        matches: (waitlistData ?? [])
          .filter((entry) => entry.service_type === cancelled.service_type)
          .slice(0, 3),
      }))
    },
  })

  return { waitlist, addEntry, removeEntry, autoMatch }
}
