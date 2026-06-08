import { CheckCircle, Calendar, AlertCircle } from 'lucide-react'
import type { SocialActionDto } from '../hooks/useSocialActions'
import type { DonationDto } from '../hooks/useDonations'

interface CalendarBimesterCardProps {
  monthName: string
  monthCode: string
  action?: SocialActionDto
  donations: DonationDto[]
  isLeaderOrAdmin: boolean
  onSelect: (action?: SocialActionDto, bimesterMonth?: number) => void
}

export function CalendarBimesterCard({
  monthName,
  monthCode,
  action,
  donations,
  isLeaderOrAdmin,
  onSelect,
}: CalendarBimesterCardProps) {
  // Filtra as doações triadas (estoque)
  const triagedDonations = donations.filter((d) => d.status === 'Triaged')

  // Calcula estoque por categoria
  const foodStock = triagedDonations
    .filter((d) => d.category === 'Food')
    .reduce((sum, d) => sum + d.quantity, 0)

  const hygieneStock = triagedDonations
    .filter((d) => d.category === 'HygieneKits')
    .reduce((sum, d) => sum + d.quantity, 0)

  const clothesStock = triagedDonations
    .filter((d) => d.category === 'Clothes')
    .reduce((sum, d) => sum + d.quantity, 0)

  const moneyStock = triagedDonations
    .filter((d) => d.category === 'Money')
    .reduce((sum, d) => sum + (d.monetaryValue || 0), 0)

  // Metas fixas
  const targets = { Food: 100, HygieneKits: 30, Clothes: 50, Money: 1500 }

  // Percentuais de progresso limitado a 100%
  const foodPct = Math.min(100, Math.round((foodStock / targets.Food) * 100))
  const hygienePct = Math.min(100, Math.round((hygieneStock / targets.HygieneKits) * 100))
  const clothesPct = Math.min(100, Math.round((clothesStock / targets.Clothes) * 100))
  const moneyPct = Math.min(100, Math.round((moneyStock / targets.Money) * 100))

  const averagePct = Math.round((foodPct + hygienePct + clothesPct + moneyPct) / 4)

  const formatDate = (dateStr: string) => {
    const [y, m, d] = dateStr.split('-')
    return `${d}/${m}/${y}`
  }

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Draft':
        return 'bg-amber-50 text-amber-700 border-amber-200/50'
      case 'Confirmed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200/50'
      case 'Completed':
        return 'bg-blue-50 text-blue-700 border-blue-200/50'
      default:
        return 'bg-neutral-100 text-neutral-600 border-neutral-200'
    }
  }

  const getStatusLabel = (status: string) => {
    if (status === 'Draft') return 'Rascunho'
    if (status === 'Confirmed') return 'Confirmada'
    if (status === 'Completed') return 'Concluída'
    return status
  }

  // Mapeia o código do mês para o número do mês (1-indexado)
  const monthMap: Record<string, number> = {
    fev: 2,
    abr: 4,
    jun: 6,
    ago: 8,
    out: 10,
    dez: 12,
  }

  return (
    <div
      onClick={() => onSelect(action, monthMap[monthCode])}
      className={`border rounded-2xl p-5 flex flex-col justify-between h-48 transition-all cursor-pointer bg-white group ${
        action
          ? 'border-neutral-200 hover:border-emerald-600 hover:shadow-md hover:shadow-emerald-500/5'
          : 'border-dashed border-neutral-300 hover:border-emerald-500 hover:bg-neutral-50/50'
      }`}
    >
      <div>
        <div className="flex justify-between items-start">
          <span className="text-neutral-400 text-[10px] uppercase font-bold tracking-widest">
            {monthName}
          </span>
          {action && (
            <span
              className={`inline-flex items-center gap-1 text-[9px] font-bold px-2 py-0.5 rounded-full border ${getStatusStyle(
                action.status
              )}`}
            >
              {action.status === 'Completed' && <CheckCircle className="h-2.5 w-2.5" />}
              {getStatusLabel(action.status)}
            </span>
          )}
        </div>

        {action ? (
          <div className="mt-2.5">
            <h4 className="font-extrabold text-neutral-800 text-sm group-hover:text-emerald-700 transition-colors line-clamp-1">
              {action.title}
            </h4>
            <p className="text-[11px] text-neutral-500 mt-1 font-semibold flex items-center gap-1">
              <Calendar className="h-3 w-3 text-neutral-400" />
              {formatDate(action.scheduledDate)}
            </p>
          </div>
        ) : (
          <div className="mt-4 text-center py-2">
            <p className="text-xs text-neutral-400 font-semibold italic">Janela Livre</p>
            {isLeaderOrAdmin && (
              <span className="mt-2 inline-flex text-[9px] font-bold text-emerald-700 bg-emerald-50 group-hover:bg-emerald-700 group-hover:text-white px-2 py-1 rounded-md transition-colors">
                Agendar Ação
              </span>
            )}
          </div>
        )}
      </div>

      {action && action.status !== 'Completed' && action.status !== 'Cancelled' && (
        <div className="space-y-1.5 mt-auto pt-3 border-t border-neutral-100">
          <div className="flex justify-between text-[10px] font-bold text-neutral-500">
            <span>Meta de Estoque</span>
            <span className={averagePct >= 80 ? 'text-emerald-600' : 'text-neutral-700'}>
              {averagePct}%
            </span>
          </div>
          <div className="w-full bg-neutral-100 rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-1.5 rounded-full transition-all duration-500 ${
                averagePct >= 80 ? 'bg-emerald-600' : averagePct >= 50 ? 'bg-amber-500' : 'bg-red-500'
              }`}
              style={{ width: `${averagePct}%` }}
            ></div>
          </div>
        </div>
      )}

      {action && action.status === 'Completed' && (
        <div className="mt-auto pt-3 border-t border-neutral-100 flex items-center gap-1.5 text-emerald-700">
          <CheckCircle className="h-4 w-4 shrink-0" />
          <span className="text-[10px] font-bold uppercase tracking-wider">Ação Realizada</span>
        </div>
      )}

      {action && action.status === 'Cancelled' && (
        <div className="mt-auto pt-3 border-t border-neutral-100 flex items-center gap-1.5 text-neutral-400">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span className="text-[10px] font-bold uppercase tracking-wider">Ação Cancelada</span>
        </div>
      )}
    </div>
  )
}
