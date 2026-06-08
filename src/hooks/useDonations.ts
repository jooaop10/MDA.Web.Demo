import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '../api/client'

export interface DonationDto {
  id: string
  donorName: string
  category: 'Clothes' | 'Food' | 'HygieneKits' | 'Money' | 'Toothpaste' | 'Toothbrush' | 'Soap' | 'Pads' | 'ToiletPaper' | 'DogFood' | 'PaperStationery' | 'KitBags' | 'Water'
  quantity: number
  unit: string
  monetaryValue?: number | null
  status: 'Received' | 'Triaged' | 'Distributed' | 'Cancelled'
  registeredById: string
  registeredByName: string
  triagedById?: string | null
  triagedByName?: string | null
  notes: string
  createdAt: string
  updatedAt: string
}

export interface CreateDonationRequest {
  donorName: string
  category: 'Clothes' | 'Food' | 'HygieneKits' | 'Money' | 'Toothpaste' | 'Toothbrush' | 'Soap' | 'Pads' | 'ToiletPaper' | 'DogFood' | 'PaperStationery' | 'KitBags' | 'Water'
  quantity: number
  unit: string
  monetaryValue?: number | null
  notes: string
  isTriaged?: boolean
  clothesType?: string | null
}

export interface UpdateDonationRequest {
  donorName: string
  category: 'Clothes' | 'Food' | 'HygieneKits' | 'Money' | 'Toothpaste' | 'Toothbrush' | 'Soap' | 'Pads' | 'ToiletPaper' | 'DogFood' | 'PaperStationery' | 'KitBags' | 'Water'
  quantity: number
  unit: string
  monetaryValue?: number | null
  notes: string
}

export interface PaginatedResult<T> {
  items: T[]
  pageNumber: number
  pageSize: number
  totalCount: number
  totalPages: number
  hasPreviousPage: boolean
  hasNextPage: boolean
}

export interface DonationFilters {
  category?: string
  status?: string
  pageNumber?: number
  pageSize?: number
}

// Hook para consultar a lista de doações com filtros opcionais
export function useDonations(filters: DonationFilters = {}) {
  return useQuery<PaginatedResult<DonationDto>, Error>({
    queryKey: ['donations', filters],
    queryFn: async () => {
      const params: Record<string, string> = {}
      if (filters.category && filters.category !== 'Todos') {
        params.category = filters.category
      }
      if (filters.status && filters.status !== 'Todos') {
        params.status = filters.status
      }
      if (filters.pageNumber !== undefined) {
        params.pageNumber = filters.pageNumber.toString()
      }
      if (filters.pageSize !== undefined) {
        params.pageSize = filters.pageSize.toString()
      }
      return apiFetch<PaginatedResult<DonationDto>>('donations', { params })
    },
  })
}

// Mutation para cadastrar uma nova doação
export function useCreateDonation() {
  const queryClient = useQueryClient()
  return useMutation<DonationDto, Error, CreateDonationRequest>({
    mutationFn: async (newDonation) => {
      return apiFetch<DonationDto>('donations', {
        method: 'POST',
        body: JSON.stringify(newDonation),
      })
    },
    onSuccess: () => {
      // Invalida a lista para forçar o recarregamento
      queryClient.invalidateQueries({ queryKey: ['donations'] })
    },
  })
}

// Mutation para atualizar os dados básicos de uma doação
export function useUpdateDonation() {
  const queryClient = useQueryClient()
  return useMutation<DonationDto, Error, { id: string; data: UpdateDonationRequest }>({
    mutationFn: async ({ id, data }) => {
      return apiFetch<DonationDto>(`donations/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      })
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['donations'] })
      queryClient.invalidateQueries({ queryKey: ['donation', variables.id] })
    },
  })
}

// Mutation para atualizar o status/triagem da doação
export function useUpdateDonationStatus() {
  const queryClient = useQueryClient()
  return useMutation<DonationDto, Error, { id: string; status: 'Received' | 'Triaged' | 'Distributed' | 'Cancelled' }>({
    mutationFn: async ({ id, status }) => {
      return apiFetch<DonationDto>(`donations/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['donations'] })
      queryClient.invalidateQueries({ queryKey: ['donation', variables.id] })
    },
  })
}

// Mutation para excluir uma doação
export function useDeleteDonation() {
  const queryClient = useQueryClient()
  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await apiFetch<void>(`donations/${id}`, {
        method: 'DELETE',
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['donations'] })
    },
  })
}
