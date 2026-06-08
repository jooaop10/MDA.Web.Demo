import { Navigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { ShieldAlert, LogOut } from 'lucide-react'

interface ProtectedRouteProps {
  children: React.ReactNode
  allowedRoles?: ('SuperAdmin' | 'Leader' | 'Organizer')[]
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user, logout } = useAuthStore()
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
        <div className="bg-white max-w-md w-full rounded-2xl p-8 shadow-lg border border-red-100 text-center animate-fadeIn">
          <div className="mx-auto w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mb-6">
            <ShieldAlert className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-bold text-neutral-900 mb-2">Acesso Restrito</h2>
          <p className="text-neutral-500 text-sm mb-8 leading-relaxed">
            Seu perfil ({user.role}) não tem permissão para acessar esta área administrativa. Caso ache que isso seja um erro, contate o Líder do projeto.
          </p>
          <div className="flex flex-col gap-3">
            <a
              href="/"
              className="py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-sm font-semibold shadow transition-all"
            >
              Ir para Painel Geral
            </a>
            <button
              onClick={logout}
              className="py-2.5 px-4 border border-neutral-200 text-neutral-600 hover:bg-neutral-50 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2"
            >
              <LogOut className="h-4 w-4" />
              Sair da Conta
            </button>
          </div>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
