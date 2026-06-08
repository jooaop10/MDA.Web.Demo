import { BrowserRouter, Routes, Route, Outlet, Link, useLocation, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Login } from './pages/Login'
import { ProtectedRoute } from './components/ProtectedRoute'
import { Header } from './components/Header'
import { DashboardTab } from './pages/DashboardTab'
import { DonationsTab } from './pages/DonationsTab'
import { CalendarTab } from './pages/CalendarTab'
import { CashRegisterTab } from './pages/CashRegisterTab'
import { Sparkles } from 'lucide-react'

// Configurações globais do cache do TanStack Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutos de cache fresco
      refetchOnWindowFocus: false,
    },
  },
})

function AppLayout() {
  const location = useLocation()

  const getTabSubtitle = () => {
    if (location.pathname === '/donations') return 'Estoque e Triagem de Insumos'
    if (location.pathname === '/calendar') return 'Planejamento Bimestral de Eventos'
    if (location.pathname === '/cash-register') return 'Caixa e Fluxo Financeiro do Projeto'
    return 'Visão Geral Estratégica'
  }

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-800 flex flex-col font-sans">
      <Header />

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {/* Banner de Boas Vindas */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-200 mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-neutral-900 flex items-center gap-2">
              Olá, Voluntário! <Sparkles className="h-5 w-5 text-amber-500 fill-amber-500" />
            </h1>
            <p className="text-neutral-500 text-sm mt-1">
              Bem-vindo ao painel estrutural do Projeto Mãos de Ajudar • <span className="font-semibold text-emerald-700">{getTabSubtitle()}</span>
            </p>
          </div>
        </div>

        {/* Links de abas no mobile (ocultados em md) */}
        <div className="flex md:hidden space-x-1 bg-neutral-200/60 p-1.5 rounded-xl mb-8 max-w-lg">
          <Link
            to="/"
            className={`flex-1 py-2 text-center text-xs font-semibold rounded-lg uppercase tracking-wider transition-all ${location.pathname === '/' ? 'bg-white text-emerald-900 shadow-sm' : 'text-neutral-600 hover:text-neutral-900'
              }`}
          >
            Dashboard
          </Link>
          <Link
            to="/donations"
            className={`flex-1 py-2 text-center text-xs font-semibold rounded-lg uppercase tracking-wider transition-all ${location.pathname === '/donations' ? 'bg-white text-emerald-900 shadow-sm' : 'text-neutral-600 hover:text-neutral-900'
              }`}
          >
            Doações
          </Link>
          <Link
            to="/calendar"
            className={`flex-1 py-2 text-center text-xs font-semibold rounded-lg uppercase tracking-wider transition-all ${location.pathname === '/calendar' ? 'bg-white text-emerald-900 shadow-sm' : 'text-neutral-600 hover:text-neutral-900'
              }`}
          >
            Calendário
          </Link>
          <Link
            to="/cash-register"
            className={`flex-1 py-2 text-center text-xs font-semibold rounded-lg uppercase tracking-wider transition-all ${location.pathname === '/cash-register' ? 'bg-white text-emerald-900 shadow-sm' : 'text-neutral-600 hover:text-neutral-900'
              }`}
          >
            Caixa
          </Link>
        </div>

        <Outlet />
      </main>

      <footer className="bg-neutral-950 text-neutral-400 border-t border-neutral-800 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
          <p>© 2026 Projeto Mãos de Ajudar.</p>
        </div>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardTab />} />
            <Route path="donations" element={<DonationsTab />} />
            <Route path="calendar" element={<CalendarTab />} />
            <Route path="cash-register" element={<CashRegisterTab />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

