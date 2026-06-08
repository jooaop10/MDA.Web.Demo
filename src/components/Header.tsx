import { useAuthStore } from '../store/authStore'
import { LogOut, User } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import logo from '../assets/logo.png'

export function Header() {
  const { user, logout } = useAuthStore()
  const location = useLocation()
  const navigate = useNavigate()

  const getActiveTab = () => {
    if (location.pathname === '/donations') return 'donations'
    if (location.pathname === '/calendar') return 'calendar'
    if (location.pathname === '/cash-register') return 'cash-register'
    return 'dashboard'
  }

  const activeTab = getActiveTab()

  const handleTabClick = (tab: 'dashboard' | 'donations' | 'calendar' | 'cash-register') => {
    if (tab === 'dashboard') {
      navigate('/')
    } else {
      navigate(`/${tab}`)
    }
  }

  const formatRole = (role?: string) => {
    switch (role) {
      case 'SuperAdmin':
        return 'Super Administrador'
      case 'Leader':
        return 'Líder (Acesso Total)'
      case 'Organizer':
        return 'Organizador (Acesso Restrito)'
      default:
        return ''
    }
  }

  return (
    <header className="bg-gradient-to-r from-emerald-800 to-emerald-950 text-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => navigate('/')}>
          <div className="bg-white p-1 rounded-full shadow-inner flex items-center justify-center">
            <img src={logo} alt="Mãos de Ajudar Logo" className="h-9 w-9 rounded-full object-cover" />
          </div>
          <div>
            <span className="font-extrabold text-lg tracking-tight block">Mãos de Ajudar</span>
            <span className="text-[10px] text-emerald-200 -mt-1 block font-medium uppercase tracking-wider">Gestão de Ações Sociais</span>
          </div>
        </div>

        {/* Navigation Tabs inside Header */}
        <nav className="hidden md:flex space-x-1 bg-emerald-900/40 p-1 rounded-xl border border-emerald-700/30">
          {(['dashboard', 'donations', 'calendar', 'cash-register'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => handleTabClick(tab)}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-200 cursor-pointer ${
                activeTab === tab 
                  ? 'bg-emerald-600 text-white shadow-sm' 
                  : 'text-emerald-100/70 hover:text-white hover:bg-emerald-800/50'
              }`}
            >
              {tab === 'dashboard' 
                ? 'Dashboard' 
                : tab === 'donations' 
                  ? 'Doações' 
                  : tab === 'calendar' 
                    ? 'Calendário' 
                    : 'Caixa'}
            </button>
          ))}
        </nav>

        {/* User Info and Logout */}
        <div className="flex items-center space-x-4">
          <div className="hidden sm:flex flex-col text-right">
            <span className="text-sm font-bold tracking-tight text-white flex items-center justify-end gap-1.5">
              <User className="h-3.5 w-3.5 text-emerald-300" />
              {user?.name}
            </span>
            <span className="text-[10px] text-emerald-200/80 font-medium">
              {formatRole(user?.role)}
            </span>
          </div>

          <button
            onClick={logout}
            id="btn-logout"
            className="p-2 bg-emerald-900/60 hover:bg-red-700/80 border border-emerald-700/40 hover:border-red-600/40 rounded-xl transition-all duration-300 text-emerald-100 hover:text-white flex items-center justify-center cursor-pointer shadow-sm"
            title="Sair da Conta"
          >
            <LogOut className="h-4.5 w-4.5" />
          </button>
        </div>
      </div>
    </header>
  )
}
