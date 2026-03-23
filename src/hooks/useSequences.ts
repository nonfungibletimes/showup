import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import type { ReminderSequence, SequenceStep } from '@/types'

interface SequencePayload {
  name: string
  steps: SequenceStep[]
}

export function useSequences(businessId?: string) {
  const queryClient = useQueryClient()

  const sequences = useQuery({
    queryKey: ['sequences', businessId],
    enabled: !!businessId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('reminder_sequences')
        .select('*')
        .eq('business_id', businessId)
        .order('created_at', { ascending: false })
      if (error) throw error
      return (data ?? []) as ReminderSequence[]
    },
  })

  const createSequence = useMutation({
    mutationFn: async (payload: SequencePayload) => {
      const { error } = await supabase.from('reminder_sequences').insert({ ...payload, business_id: businessId })
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Success')
      queryClient.invalidateQueries({ queryKey: ['sequences'] })
    },
    onError: () => toast.error('Failed'),
  })

  const updateSequence = useMutation({
    mutationFn: async ({ id, ...payload }: SequencePayload & { id: string }) => {
      const { error } = await supabase.from('reminder_sequences').update(payload).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Success')
      queryClient.invalidateQueries({ queryKey: ['sequences'] })
      queryClient.invalidateQueries({ queryKey: ['sequence'] })
    },
    onError: () => toast.error('Failed'),
  })

  const deleteSequence = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('reminder_sequences').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Success')
      queryClient.invalidateQueries({ queryKey: ['sequences'] })
    },
    onError: () => toast.error('Failed'),
  })

  return { sequences, createSequence, updateSequence, deleteSequence }
}

export function useSequenceById(sequenceId?: string) {
  return useQuery({
    queryKey: ['sequence', sequenceId],
    enabled: !!sequenceId,
    queryFn: async () => {
      const { data, error } = await supabase.from('reminder_sequences').select('*').eq('id', sequenceId).single<ReminderSequence>()
      if (error) throw error
      return data
    },
  })
}
