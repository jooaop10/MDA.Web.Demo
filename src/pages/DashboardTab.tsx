import { useState } from 'react'
import { useAuthStore } from '../store/authStore'
import { Gift, DollarSign, Calendar, Users, ShieldAlert, ChevronRight, Loader2 } from 'lucide-react'
import { useDonations } from '../hooks/useDonations'
import { useSocialActions } from '../hooks/useSocialActions'
import { useCashRegisterSummary } from '../hooks/useCashRegister'
import { UsersManagementModal } from '../components/UsersManagementModal'

export function DashboardTab() {
  const { user } = useAuthStore()
  const isLeaderOrAdmin = user?.role === 'Leader' || user?.role === 'SuperAdmin'

  const [isUsersModalOpen, setIsUsersModalOpen] = useState(false)

  const { data: donationsResult, isLoading: loadingDonations } = useDonations()
  const donations = donationsResult?.items ?? []
  const { data: actions = [], isLoading: loadingActions } = useSocialActions()
  const { data: cashSummary, isLoading: loadingCash } = useCashRegisterSummary()

  const isLoading = loadingDonations || loadingActions || loadingCash

  // 1. Contagem de Doações Físicas em estoque (Recebido ou Triado)
  const physicalItemsCount = donations
    .filter((d) => d.category !== 'Money' && (d.status === 'Received' || d.status === 'Triaged'))
    .reduce((sum, d) => sum + d.quantity, 0)

  // 2. Fundo de Ações (Saldo líquido no caixa do projeto)
  const financialFund = cashSummary?.netBalance ?? 0

  // 3. Encontrar a Próxima Ação Social Ativa
  const todayStr = new Date().toISOString().split('T')[0]
  const upcomingAction = actions
    .filter((a) => (a.status === 'Confirmed' || a.status === 'Draft') && a.scheduledDate >= todayStr)
    .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate))[0]

  const getUpcomingActionLabel = () => {
    if (!upcomingAction) return 'Nenhuma'
    const [, monthStr, yearStr] = upcomingAction.scheduledDate.split('-')
    const monthNames = [
      'Jan', 'Fevereiro', 'Mar', 'Abril', 'Mai', 'Junho',
      'Jul', 'Agosto', 'Set', 'Outubro', 'Nov', 'Dezembro'
    ]
    const monthName = monthNames[parseInt(monthStr, 10) - 1]
    return `${monthName} / ${yearStr}`
  }

  // 4. Progresso de metas bimestrais para a próxima ação
  const targets = { Food: 100, HygieneKits: 30, Clothes: 50, Money: 1500 }
  const triaged = donations.filter((d) => d.status === 'Triaged')

  const getStock = (category: string) =>
    category === 'Money'
      ? financialFund
      : triaged.filter((d) => d.category === category).reduce((sum, d) => sum + d.quantity, 0)

  const goals = [
    { label: 'Alimentos (Meta: 100 kg)', val: getStock('Food'), target: targets.Food, unit: 'kg', color: 'bg-emerald-600' },
    { label: 'Kits de Higiene (Meta: 30 kits)', val: getStock('HygieneKits'), target: targets.HygieneKits, unit: 'kits', color: 'bg-amber-500' },
    { label: 'Roupas (Meta: 50 peças)', val: getStock('Clothes'), target: targets.Clothes, unit: 'peças', color: 'bg-blue-500' },
    { label: 'Fundo Financeiro (Meta: R$ 1.500)', val: getStock('Money'), target: targets.Money, unit: 'BRL', color: 'bg-purple-600' },
  ]

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col justify-center items-center gap-3 text-xs text-neutral-400 font-semibold animate-fadeIn">
        <Loader2 className="h-6 w-6 animate-spin text-emerald-700" />
        Carregando painel geral...
      </div>
    )
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Cards Indicadores */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { icon: Gift, label: 'Doações Físicas', val: `${physicalItemsCount} Itens`, bg: 'bg-amber-50 text-amber-600' },
          { icon: DollarSign, label: 'Fundo de Ações', val: `R$ ${financialFund.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, bg: 'bg-blue-50 text-blue-600' },
          { icon: Calendar, label: 'Próxima Ação', val: getUpcomingActionLabel(), bg: 'bg-emerald-50 text-emerald-600' },
          { icon: Users, label: 'Voluntários', val: `${isLeaderOrAdmin ? 'Equipe' : 'Organização'}`, bg: 'bg-purple-50 text-purple-600' },
        ].map((c, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-200/80 flex items-center space-x-4">
            <div className={`p-3 rounded-xl ${c.bg}`}>
              <c.icon className="h-6 w-6" />
            </div>
            <div>
              <span className="text-neutral-400 text-xs font-semibold uppercase tracking-wider">{c.label}</span>
              <h3 className="text-xl font-extrabold text-neutral-900 mt-0.5">{c.val}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Progresso de Metas */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-200/80">
        <h3 className="text-base font-bold text-neutral-900 mb-5">
          {upcomingAction ? `Progresso de Insumos (Ação: ${upcomingAction.title})` : 'Progresso de Metas de Estoque'}
        </h3>
        <div className="space-y-5">
          {goals.map((m, idx) => {
            const pct = Math.min(100, Math.round((m.val / m.target) * 100))
            const displayVal = m.unit === 'BRL' ? `R$ ${m.val.toFixed(2)}` : `${m.val} ${m.unit}`
            return (
              <div key={idx}>
                <div className="flex justify-between text-xs mb-1.5 font-semibold">
                  <span className="text-neutral-600">{m.label}</span>
                  <span className="text-neutral-900">{pct}% ({displayVal} triados)</span>
                </div>
                <div className="w-full bg-neutral-100 rounded-full h-2.5">
                  <div className={`${m.color} h-2.5 rounded-full transition-all duration-500`} style={{ width: `${pct}%` }}></div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Gestão de Equipe - Visible ONLY for Leader and SuperAdmin */}
      {isLeaderOrAdmin && (
        <div className="bg-emerald-50/50 border border-emerald-200/80 rounded-2xl p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-start space-x-3">
            <ShieldAlert className="h-6 w-6 text-emerald-800 shrink-0 mt-0.5" />
            <div>
              <h4 className="font-bold text-emerald-950 text-sm">Gestão de Equipe de Voluntários</h4>
              <p className="text-emerald-800 text-xs mt-0.5 leading-relaxed">
                Como Líder, você pode gerenciar, cadastrar novos voluntários organizadores e gerenciar os níveis de acesso.
              </p>
            </div>
          </div>
          <button 
            onClick={() => setIsUsersModalOpen(true)}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg shadow-sm hover:shadow-emerald-700/10 active:scale-[0.98] transition-all flex items-center gap-1.5 self-stretch sm:self-auto justify-center cursor-pointer"
          >
            <Users className="h-3.5 w-3.5" />
            Gerenciar Organizadores <ChevronRight className="h-3 w-3" />
          </button>
        </div>
      )}

      <UsersManagementModal 
        isOpen={isUsersModalOpen} 
        onClose={() => setIsUsersModalOpen(false)} 
      />
    </div>
  )
}
