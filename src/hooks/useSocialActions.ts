import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '../api/client'

export interface SocialActionDto {
  id: string
  title: string
  description: string
  scheduledDate: string // Formato "YYYY-MM-DD"
  status: 'Draft' | 'Confirmed' | 'Completed' | 'Cancelled'
  createdById: string
  createdByName: string
  createdAt: string
  updatedAt: string
}

export interface CreateSocialActionRequest {
  title: string
  description: string
  scheduledDate: string // Formato "YYYY-MM-DD"
}

export interface UpdateSocialActionRequest {
  title: string
  description: string
  scheduledDate: string // Formato "YYYY-MM-DD"
}

export interface UpdateSocialActionStatusRequest {
  status: 'Draft' | 'Confirmed' | 'Completed' | 'Cancelled'
}

// Hook para consultar todas as ações sociais
export function useSocialActions() {
  return useQuery<SocialActionDto[], Error>({
    queryKey: ['socialActions'],
    queryFn: async () => {
      return apiFetch<SocialActionDto[]>('social-actions')
    },
  })
}

// Hook para consultar uma ação social específica
export function useSocialActionById(id: string) {
  return useQuery<SocialActionDto, Error>({
    queryKey: ['socialAction', id],
    queryFn: async () => {
      return apiFetch<SocialActionDto>(`social-actions/${id}`)
    },
    enabled: !!id,
  })
}

// Mutation para cadastrar uma nova ação social
export function useCreateSocialAction() {
  const queryClient = useQueryClient()
  return useMutation<SocialActionDto, Error, CreateSocialActionRequest>({
    mutationFn: async (newAction) => {
      return apiFetch<SocialActionDto>('social-actions', {
        method: 'POST',
        body: JSON.stringify(newAction),
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['socialActions'] })
    },
  })
}

// Mutation para atualizar dados básicos de uma ação social
export function useUpdateSocialAction() {
  const queryClient = useQueryClient()
  return useMutation<SocialActionDto, Error, { id: string; data: UpdateSocialActionRequest }>({
    mutationFn: async ({ id, data }) => {
      return apiFetch<SocialActionDto>(`social-actions/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      })
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['socialActions'] })
      queryClient.invalidateQueries({ queryKey: ['socialAction', variables.id] })
    },
  })
}

// Mutation para alterar o status da ação social (Confirmada, Cancelada, etc.)
export function useUpdateSocialActionStatus() {
  const queryClient = useQueryClient()
  return useMutation<SocialActionDto, Error, { id: string; status: 'Draft' | 'Confirmed' | 'Completed' | 'Cancelled' }>({
    mutationFn: async ({ id, status }) => {
      return apiFetch<SocialActionDto>(`social-actions/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['socialActions'] })
      queryClient.invalidateQueries({ queryKey: ['socialAction', variables.id] })
    },
  })
}

export interface SocialActionExecutionHistoryDto {
  socialActionId: string
  isExecutionUnlocked: boolean
  unlockedAt?: string | null
  unlockedByName?: string | null
  financialCycleCost: number
  clothesBagsMasculinoDistributed: number
  clothesBagsFemininoDistributed: number
  clothesBagsInfantilMDistributed: number
  clothesBagsInfantilFDistributed: number
  clothesBagsFrioMasculinoDistributed: number
  clothesBagsFrioFemininoDistributed: number
  quentinhasDistributed: number
  cestasBasicasDistributed: number
  waterBottlesDistributed: number
  hygieneKitsDistributed: number
  absorbentKitsDistributed: number
  toiletPaperKitsDistributed: number
}

// Hook para consultar o histórico / resumo de execução física
export function useSocialActionExecutionHistory(actionId: string) {
  return useQuery<SocialActionExecutionHistoryDto, Error>({
    queryKey: ['socialActionExecutionHistory', actionId],
    queryFn: async () => {
      return apiFetch<SocialActionExecutionHistoryDto>(`social-actions/${actionId}/execution/history`)
    },
    enabled: !!actionId,
  })
}

// Mutation para destrancar a execução física (SuperAdmin apenas)
export function useUnlockSocialActionExecution() {
  const queryClient = useQueryClient()
  return useMutation<void, Error, string>({
    mutationFn: async (actionId) => {
      await apiFetch<void>(`social-actions/${actionId}/execution/unlock`, {
        method: 'POST',
      })
    },
    onSuccess: (_, actionId) => {
      queryClient.invalidateQueries({ queryKey: ['socialActionExecutionHistory', actionId] })
      queryClient.invalidateQueries({ queryKey: ['socialActions'] })
    },
  })
}

export interface DistributeItemsRequest {
  clothesBags?: { type: string; quantity: number }[]
  quentinhas: number
  cestasBasicas: number
  waterBottles: number
  hygieneKits: number
  absorbentKits: number
  toiletPaperKits: number
}

// Mutation para registrar saída de doações físicas (distribuição)
export function useDistributeExecutionItems() {
  const queryClient = useQueryClient()
  return useMutation<void, Error, { actionId: string; data: DistributeItemsRequest }>({
    mutationFn: async ({ actionId, data }) => {
      await apiFetch<void>(`social-actions/${actionId}/execution/distribute`, {
        method: 'POST',
        body: JSON.stringify(data),
      })
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['socialActionExecutionHistory', variables.actionId] })
      queryClient.invalidateQueries({ queryKey: ['inventory'] })
      queryClient.invalidateQueries({ queryKey: ['donations'] })
    },
  })
}

