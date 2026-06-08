import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from '../api/client'

export interface UserDto {
  id: string
  name: string
  email: string
  role: 'SuperAdmin' | 'Leader' | 'Organizer'
  isActive: boolean
}

export interface RegisterUserRequest {
  name: string
  email: string
  password?: string
  role: 'SuperAdmin' | 'Leader' | 'Organizer'
}

export interface UpdateUserRequest {
  name: string
  email: string
  role: 'SuperAdmin' | 'Leader' | 'Organizer'
}

// Hook para buscar a lista de voluntários
export function useUsers() {
  return useQuery<UserDto[], Error>({
    queryKey: ['users'],
    queryFn: async () => {
      return apiFetch<UserDto[]>('users')
    },
  })
}

// Mutation para cadastrar um novo voluntário
export function useRegisterUser() {
  const queryClient = useQueryClient()
  return useMutation<UserDto, Error, RegisterUserRequest>({
    mutationFn: async (newUser) => {
      return apiFetch<UserDto>('users', {
        method: 'POST',
        body: JSON.stringify(newUser),
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}

// Mutation para editar parcialmente dados do voluntário
export function useUpdateUser() {
  const queryClient = useQueryClient()
  return useMutation<UserDto, Error, { id: string; data: UpdateUserRequest }>({
    mutationFn: async ({ id, data }) => {
      return apiFetch<UserDto>(`users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}

// Mutation para excluir um voluntário
export function useDeleteUser() {
  const queryClient = useQueryClient()
  return useMutation<void, Error, string>({
    mutationFn: async (id) => {
      await apiFetch<void>(`users/${id}`, {
        method: 'DELETE',
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    },
  })
}
