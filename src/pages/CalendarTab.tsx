import { useState } from 'react'
import { Loader2, AlertCircle } from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import {
  useSocialActions,
  useCreateSocialAction,
  useUpdateSocialAction,
  useUpdateSocialActionStatus,
} from '../hooks/useSocialActions'
import type { SocialActionDto } from '../hooks/useSocialActions'
import { useDonations } from '../hooks/useDonations'
import { CalendarBimesterCard } from '../components/CalendarBimesterCard'
import { SocialActionModal } from '../components/SocialActionModal'
import { SocialActionDetailModal } from '../components/SocialActionDetailModal'

export function CalendarTab() {
  const { user } = useAuthStore()
  const isLeaderOrAdmin = user?.role === 'Leader' || user?.role === 'SuperAdmin'

  const [selectedYear, setSelectedYear] = useState<number>(2026)
  const [selectedAction, setSelectedAction] = useState<SocialActionDto | undefined>()
  const [selectedMonth, setSelectedMonth] = useState<number | undefined>()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isDetailOpen, setIsDetailOpen] = useState(false)

  // API Queries
  const { data: actions = [], isLoading: loadingActions, isError: errorActions } = useSocialActions()
  const { data: donationsResult, isLoading: loadingDonations } = useDonations()
  const donations = donationsResult?.items ?? []

  // API Mutations
  const createMutation = useCreateSocialAction()
  const updateMutation = useUpdateSocialAction()
  const updateStatusMutation = useUpdateSocialActionStatus()

  const bimesters = [
    { name: 'Fevereiro', code: 'fev', month: 2 },
    { name: 'Abril', code: 'abr', month: 4 },
    { name: 'Junho', code: 'jun', month: 6 },
    { name: 'Agosto', code: 'ago', month: 8 },
    { name: 'Outubro', code: 'out', month: 10 },
    { name: 'Dezembro', code: 'dez', month: 12 },
  ]

  const handleSelectBimester = (action?: SocialActionDto, bimesterMonth?: number) => {
    if (action) {
      setSelectedAction(action)
      setIsDetailOpen(true)
    } else if (isLeaderOrAdmin) {
      setSelectedAction(undefined)
      setSelectedMonth(bimesterMonth)
      setIsModalOpen(true)
    }
  }

  const handleFormSubmit = async (values: { title: string; description?: string; scheduledDate: string }) => {
    const payload = { title: values.title, description: values.description || '', scheduledDate: values.scheduledDate }
    try {
      if (selectedAction) {
        await updateMutation.mutateAsync({ id: selectedAction.id, data: payload })
      } else {
        await createMutation.mutateAsync(payload)
      }
      setIsModalOpen(false)
    } catch (err: any) {
      alert(err.message || 'Erro ao salvar ação social.')
    }
  }

  const handleUpdateStatus = async (status: 'Draft' | 'Confirmed' | 'Completed' | 'Cancelled') => {
    if (!selectedAction) return
    try {
      await updateStatusMutation.mutateAsync({ id: selectedAction.id, status })
      setIsDetailOpen(false)
    } catch (err: any) {
      alert(err.message || 'Erro ao atualizar status.')
    }
  }

  // Filtra ações do ano selecionado
  const yearlyActions = actions.filter((a) => new Date(a.scheduledDate).getFullYear() === selectedYear)

  const isLoading = loadingActions || loadingDonations

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-neutral-200/80 animate-fadeIn">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h3 className="text-base font-bold text-neutral-900">Calendário Bimestral de Ações</h3>
          <p className="text-neutral-500 text-xs mt-1 leading-relaxed">
            Regra: As ações ocorrem a cada 2 meses (Mês Par) a partir de Fevereiro.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="bg-neutral-50 border border-neutral-200 rounded-lg px-3 py-1.5 text-xs font-semibold focus:outline-none"
          >
            {[2025, 2026, 2027, 2028].map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="py-12 flex justify-center items-center gap-2 text-xs text-neutral-400 font-semibold">
          <Loader2 className="h-4 w-4 animate-spin text-emerald-700" /> Carregando calendário...
        </div>
      ) : errorActions ? (
        <div className="py-8 text-center text-neutral-500 text-xs flex flex-col items-center gap-2">
          <AlertCircle className="h-8 w-8 text-red-400" /> Falha ao carregar ações sociais.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          {bimesters.map((bim) => {
            // Encontra a ação ativa ou primeira cadastrada para este bimestre
            const action = yearlyActions.find((a) => {
              const month = parseInt(a.scheduledDate.split('-')[1], 10)
              return month === bim.month && a.status !== 'Cancelled'
            }) || yearlyActions.find((a) => {
              const month = parseInt(a.scheduledDate.split('-')[1], 10)
              return month === bim.month
            })

            return (
              <CalendarBimesterCard
                key={bim.code}
                monthName={bim.name}
                monthCode={bim.code}
                action={action}
                donations={donations}
                isLeaderOrAdmin={isLeaderOrAdmin}
                onSelect={handleSelectBimester}
              />
            )
          })}
        </div>
      )}

      {/* Modais */}
      <SocialActionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        bimesterMonth={selectedMonth}
        year={selectedYear}
        actionToEdit={selectedAction}
        onSubmit={handleFormSubmit}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      />

      {selectedAction && (
        <SocialActionDetailModal
          isOpen={isDetailOpen}
          onClose={() => setIsDetailOpen(false)}
          action={selectedAction}
          donations={donations}
          isLeaderOrAdmin={isLeaderOrAdmin}
          onEdit={() => {
            setIsDetailOpen(false)
            setIsModalOpen(true)
          }}
          onUpdateStatus={handleUpdateStatus}
          isSubmittingStatus={updateStatusMutation.isPending}
        />
      )}
    </div>
  )
}
