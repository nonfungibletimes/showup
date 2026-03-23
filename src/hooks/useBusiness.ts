import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import type { Business } from '@/types'

interface BusinessPayload {
  name: string
  category?: string | null
  timezone?: string
  phone?: string | null
  plan?: string
}

export function useBusiness(ownerId?: string) {
  const queryClient = useQueryClient()

  const business = useQuery({
    queryKey: ['business', ownerId],
    enabled: !!ownerId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('businesses')
        .select('*')
        .eq('owner_id', ownerId)
        .maybeSingle<Business>()

      if (error) throw error
      return data
    },
  })

  const createBusiness = useMutation({
    mutationFn: async (payload: BusinessPayload) => {
      if (!ownerId) throw new Error('Missing owner')
      const { data: existing } = await supabase
        .from('businesses')
        .select('id')
        .eq('owner_id', ownerId)
        .maybeSingle()

      if (existing?.id) return existing

      const { data, error } = await supabase
        .from('businesses')
        .insert({
          owner_id: ownerId,
          name: payload.name,
          category: payload.category ?? null,
          timezone: payload.timezone ?? 'America/Chicago',
          phone: payload.phone ?? null,
          plan: payload.plan ?? 'Solo',
        })
        .select('id')
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      toast.success('Success')
      queryClient.invalidateQueries({ queryKey: ['business'] })
    },
    onError: () => toast.error('Failed'),
  })

  const updateBusiness = useMutation({
    mutationFn: async (payload: Partial<BusinessPayload>) => {
      if (!business.data?.id) throw new Error('Business not found')
      const { error } = await supabase.from('businesses').update(payload).eq('id', business.data.id)
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Success')
      queryClient.invalidateQueries({ queryKey: ['business'] })
    },
    onError: () => toast.error('Failed'),
  })

  return {
    business,
    createBusiness,
    updateBusiness,
  }
}
