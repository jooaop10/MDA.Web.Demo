import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '../api/client'
import type { PaginatedResult } from './useDonations'

export interface PurchaseItemRequest {
  itemName: string
  category: string
  quantity: number
  unit: string
}

export interface PurchaseItemDto {
  id: string
  itemName: string
  category: string
  quantity: number
  unit: string
}

export interface FinancialTransactionDto {
  id: string
  type: 'Inflow' | 'Outflow'
  donorName?: string | null
  amount: number
  origin?: 'Market' | 'Other' | null
  description?: string | null
  createdById: string
  createdByName: string
  createdAt: string
  items: PurchaseItemDto[]
}

export interface FinancialSummaryDto {
  totalInflows: number
  totalOutflows: number
  netBalance: number
}

export interface CreateFinancialTransactionRequest {
  type: 'Inflow' | 'Outflow'
  amount: number
  donorName?: string
  origin?: 'Market' | 'Other'
  description?: string
  items?: PurchaseItemRequest[]
}

export interface CashRegisterFilters {
  type?: string
  fromDate?: string
  toDate?: string
  pageNumber?: number
  pageSize?: number
}

export function useCashRegisterTransactions(filters: CashRegisterFilters = {}) {
  return useQuery<PaginatedResult<FinancialTransactionDto>, Error>({
    queryKey: ['cashRegisterTransactions', filters],
    queryFn: async () => {
      const params: Record<string, string> = {}
      if (filters.type && filters.type !== 'Todos') {
        params.type = filters.type
      }
      if (filters.fromDate) {
        params.fromDate = filters.fromDate
      }
      if (filters.toDate) {
        params.toDate = filters.toDate
      }
      if (filters.pageNumber !== undefined) {
        params.pageNumber = filters.pageNumber.toString()
      }
      if (filters.pageSize !== undefined) {
        params.pageSize = filters.pageSize.toString()
      }
      return apiFetch<PaginatedResult<FinancialTransactionDto>>('cash-register', { params })
    },
  })
}

export function useCashRegisterSummary() {
  return useQuery<FinancialSummaryDto, Error>({
    queryKey: ['cashRegisterSummary'],
    queryFn: async () => {
      return apiFetch<FinancialSummaryDto>('cash-register/summary')
    },
  })
}

export function useCreateFinancialTransaction() {
  const queryClient = useQueryClient()
  return useMutation<FinancialTransactionDto, Error, CreateFinancialTransactionRequest>({
    mutationFn: async (newTransaction) => {
      return apiFetch<FinancialTransactionDto>('cash-register', {
        method: 'POST',
        body: JSON.stringify(newTransaction),
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cashRegisterTransactions'] })
      queryClient.invalidateQueries({ queryKey: ['cashRegisterSummary'] })
      queryClient.invalidateQueries({ queryKey: ['donations'] })
      queryClient.invalidateQueries({ queryKey: ['inventory'] })
    },
  })
}
