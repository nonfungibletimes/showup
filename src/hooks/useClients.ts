import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import { riskFromShowRate } from '@/lib/utils'
import type { Client, RiskScore } from '@/types'

interface ClientFilters {
  search?: string
  risk?: 'all' | RiskScore
}

interface ClientPayload {
  name: string
  email?: string | null
  phone?: string | null
  notes?: string | null
  show_rate?: number
  total_appointments?: number
  no_shows?: number
}

function withRisk(payload: Partial<ClientPayload>) {
  const showRate = Number(payload.show_rate ?? 100)
  return { ...payload, show_rate: showRate, risk_score: riskFromShowRate(showRate) }
}

export function useClients(businessId?: string, filters: ClientFilters = {}) {
  const queryClient = useQueryClient()
  const { search = '', risk = 'all' } = filters

  const clients = useQuery({
    queryKey: ['clients', businessId, search, risk],
    enabled: !!businessId,
    queryFn: async () => {
      let query = supabase.from('clients').select('*').eq('business_id', businessId).order('created_at', { ascending: false })

      if (search.trim()) {
        query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`)
      }
      if (risk !== 'all') {
        query = query.eq('risk_score', risk)
      }

      const { data, error } = await query
      if (error) throw error
      return (data ?? []) as Client[]
    },
  })

  const createClient = useMutation({
    mutationFn: async (payload: ClientPayload) => {
      const { error } = await supabase.from('clients').insert({
        business_id: businessId,
        ...withRisk(payload),
        total_appointments: payload.total_appointments ?? 0,
        no_shows: payload.no_shows ?? 0,
      })
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Success')
      queryClient.invalidateQueries({ queryKey: ['clients'] })
    },
    onError: () => toast.error('Failed'),
  })

  const updateClient = useMutation({
    mutationFn: async ({ id, ...payload }: Partial<ClientPayload> & { id: string }) => {
      const { error } = await supabase.from('clients').update(withRisk(payload)).eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Success')
      queryClient.invalidateQueries({ queryKey: ['clients'] })
      queryClient.invalidateQueries({ queryKey: ['client'] })
    },
    onError: () => toast.error('Failed'),
  })

  const deleteClient = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('clients').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      toast.success('Success')
      queryClient.invalidateQueries({ queryKey: ['clients'] })
    },
    onError: () => toast.error('Failed'),
  })

  return {
    clients,
    createClient,
    updateClient,
    deleteClient,
  }
}

export function useClientById(clientId?: string) {
  return useQuery({
    queryKey: ['client', clientId],
    enabled: !!clientId,
    queryFn: async () => {
      const { data, error } = await supabase.from('clients').select('*').eq('id', clientId).single<Client>()
      if (error) throw error
      return data
    },
  })
}
