import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface UserDto {
  id: string
  name: string
  email: string
  role: 'SuperAdmin' | 'Leader' | 'Organizer'
  isActive: boolean
}

interface AuthState {
  token: string | null
  user: UserDto | null
  isAuthenticated: boolean
  login: (token: string, user: UserDto) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      login: (token, user) => set({ token, user, isAuthenticated: true }),
      logout: () => set({ token: null, user: null, isAuthenticated: false }),
    }),
    {
      name: 'mda-auth-storage',
    }
  )
)
