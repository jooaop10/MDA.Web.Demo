import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '../api/client'

export interface InventoryItemDto {
  id: string
  name: string
  category: 'Food' | 'Clothes' | 'Hygiene' | 'PaperStationery' | 'DogFood' | 'KitBags' | 'AssembledKits'
  quantity: number
  unit: string
  subCategory?: string | null
  updatedAt: string
}

export interface InventoryFilters {
  category?: string
}

export function useInventory(filters: InventoryFilters = {}) {
  return useQuery<InventoryItemDto[], Error>({
    queryKey: ['inventory', filters],
    queryFn: async () => {
      const params: Record<string, string> = {}
      if (filters.category && filters.category !== 'Todos') {
        params.category = filters.category
      }
      return apiFetch<InventoryItemDto[]>('inventory', { params })
    },
  })
}

export interface TriageClothesRequest {
  sourceQuantity: number
  targetType: 'Masculino' | 'Feminino' | 'Infantil Masculino' | 'Infantil Feminino' | 'Roupa de Frio Masculino' | 'Roupa de Frio Feminino'
}

export function useTriageClothes() {
  const queryClient = useQueryClient()
  return useMutation<InventoryItemDto, Error, TriageClothesRequest>({
    mutationFn: async (payload) => {
      return apiFetch<InventoryItemDto>('inventory/triage/clothes', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] })
    },
  })
}

export interface AssembleHygieneRequest {
  quantity: number
  bagSize: 'Grande' | 'Pequeno'
}

export function useAssembleHygiene() {
  const queryClient = useQueryClient()
  return useMutation<InventoryItemDto, Error, AssembleHygieneRequest>({
    mutationFn: async (payload) => {
      return apiFetch<InventoryItemDto>('inventory/assemble/hygiene', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] })
    },
  })
}

export interface AssembleCestasRequest {
  quantity: number
}

export function useAssembleCestas() {
  const queryClient = useQueryClient()
  return useMutation<InventoryItemDto, Error, AssembleCestasRequest>({
    mutationFn: async (payload) => {
      return apiFetch<InventoryItemDto>('inventory/assemble/cestas', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] })
    },
  })
}

export interface AssembleIngredientRequest {
  itemName: string
  quantity: number
  unit: string
}

export interface AssembleQuentinhasRequest {
  ingredients: AssembleIngredientRequest[]
  quentinhasProduced: number
}

export function useAssembleQuentinhas() {
  const queryClient = useQueryClient()
  return useMutation<InventoryItemDto, Error, AssembleQuentinhasRequest>({
    mutationFn: async (payload) => {
      return apiFetch<InventoryItemDto>('inventory/assemble/quentinhas', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] })
    },
  })
}

export interface UpdateInventoryItemRequest {
  id: string
  quantity: number
}

export function useUpdateInventoryItem() {
  const queryClient = useQueryClient()
  return useMutation<InventoryItemDto, Error, UpdateInventoryItemRequest>({
    mutationFn: async ({ id, quantity }) => {
      return apiFetch<InventoryItemDto>(`inventory/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ quantity }),
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] })
    },
  })
}

