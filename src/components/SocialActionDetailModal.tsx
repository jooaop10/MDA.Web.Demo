import { useState } from 'react'
import { 
  X, 
  Calendar, 
  User, 
  Play, 
  Archive, 
  Ban, 
  Edit2, 
  Lock, 
  Unlock, 
  Loader2, 
  AlertCircle, 
  CheckCircle2, 
  History,
  TrendingDown
} from 'lucide-react'
import type { SocialActionDto, DistributeItemsRequest } from '../hooks/useSocialActions'
import type { DonationDto } from '../hooks/useDonations'
import { useAuthStore } from '../store/authStore'
import { 
  useSocialActionExecutionHistory, 
  useUnlockSocialActionExecution, 
  useDistributeExecutionItems 
} from '../hooks/useSocialActions'
import { 
  useInventory,
  useTriageClothes,
  useAssembleHygiene,
  useAssembleCestas,
  useAssembleQuentinhas
} from '../hooks/useInventory'

interface SocialActionDetailModalProps {
  isOpen: boolean
  onClose: () => void
  action: SocialActionDto
  donations: DonationDto[]
  isLeaderOrAdmin: boolean
  onEdit: () => void
  onUpdateStatus: (status: 'Draft' | 'Confirmed' | 'Completed' | 'Cancelled') => void
  isSubmittingStatus: boolean
}

const targets = { Food: 100, HygieneKits: 30, Clothes: 50, Money: 1500 }
const categories = [
  { key: 'Food', label: 'Alimentos', unit: 'kg', target: targets.Food, icon: '🍎' },
  { key: 'HygieneKits', label: 'Kits de Higiene', unit: 'kits', target: targets.HygieneKits, icon: '🧼' },
  { key: 'Clothes', label: 'Roupas', unit: 'peças', target: targets.Clothes, icon: '👕' },
  { key: 'Money', label: 'Fundo Financeiro', unit: 'BRL', target: targets.Money, icon: '💰' },
]

const getStatusColor = (status: string) => {
  if (status === 'Draft') return 'bg-amber-50 text-amber-700 border-amber-200/50'
  if (status === 'Confirmed') return 'bg-emerald-50 text-emerald-700 border-emerald-200/50'
  if (status === 'Completed') return 'bg-blue-50 text-blue-700 border-blue-200/50'
  return 'bg-red-50 text-red-700 border-red-200/50'
}

export function SocialActionDetailModal({
  isOpen,
  onClose,
  action,
  donations,
  isLeaderOrAdmin,
  onEdit,
  onUpdateStatus,
  isSubmittingStatus,
}: SocialActionDetailModalProps) {
  if (!isOpen) return null

  const { user } = useAuthStore()
  const isSuperAdmin = user?.role === 'SuperAdmin'

  // Modos de visualização principal: 'details' ou 'execution'
  const [modalTab, setModalTab] = useState<'details' | 'execution'>('details')

  // Sub-abas de execução: 'triage' (Produção), 'distribution' (Saídas), 'history' (Relatório)
  const [execSubTab, setExecSubTab] = useState<'triage' | 'distribution' | 'history'>('triage')

  // Sub-abas de triagem/produção interna: 'clothes', 'hygiene', 'cestas', 'quentinhas'
  const [triageSubTab, setTriageSubTab] = useState<'clothes' | 'hygiene' | 'cestas' | 'quentinhas'>('clothes')

  // Feedbacks visuais
  const [actionError, setActionError] = useState<string | null>(null)
  const [actionSuccess, setActionSuccess] = useState<string | null>(null)

  // API Queries & Mutations
  const { data: execHistory, isLoading: loadingExec } = useSocialActionExecutionHistory(action.id)
  const { data: inventoryItems = [] } = useInventory()

  const unlockMutation = useUnlockSocialActionExecution()
  const triageClothesMutation = useTriageClothes()
  const assembleHygieneMutation = useAssembleHygiene()
  const assembleCestasMutation = useAssembleCestas()
  const assembleQuentinhasMutation = useAssembleQuentinhas()
  const distributeMutation = useDistributeExecutionItems()

  // Estados dos formulários de triagem/produção
  const [clothesQty, setClothesQty] = useState<string>('1')
  const [clothesTarget, setClothesTarget] = useState<'Masculino' | 'Feminino' | 'Infantil Masculino' | 'Infantil Feminino' | 'Roupa de Frio Masculino' | 'Roupa de Frio Feminino'>('Masculino')

  const [hygieneQty, setHygieneQty] = useState<string>('1')
  const [hygieneSize, setHygieneSize] = useState<'Grande' | 'Pequeno'>('Grande')

  const [cestasQty, setCestasQty] = useState<string>('1')

  const [quentinhaArroz, setQuentinhaArroz] = useState<string>('')
  const [quentinhaFeijao, setQuentinhaFeijao] = useState<string>('')
  const [quentinhaMacarrao, setQuentinhaMacarrao] = useState<string>('')
  const [quentinhaFrango, setQuentinhaFrango] = useState<string>('')
  const [quentinhaMolho, setQuentinhaMolho] = useState<string>('')
  const [quentinhaProduced, setQuentinhaProduced] = useState<string>('10')

  // Estados do formulário de distribuição (saída para ação)
  const [distClothesMasculino, setDistClothesMasculino] = useState<string>('')
  const [distClothesFeminino, setDistClothesFeminino] = useState<string>('')
  const [distClothesInfantilM, setDistClothesInfantilM] = useState<string>('')
  const [distClothesInfantilF, setDistClothesInfantilF] = useState<string>('')
  const [distClothesFrioMasculino, setDistClothesFrioMasculino] = useState<string>('')
  const [distClothesFrioFeminino, setDistClothesFrioFeminino] = useState<string>('')
  const [distQuentinhas, setDistQuentinhas] = useState<string>('')
  const [distCestas, setDistCestas] = useState<string>('')
  const [distWater, setDistWater] = useState<string>('')
  const [distHygiene, setDistHygiene] = useState<string>('')
  const [distAbsorbent, setDistAbsorbent] = useState<string>('')
  const [distToiletPaper, setDistToiletPaper] = useState<string>('')

  // Auxiliares de consulta de estoque atual
  const getStockQty = (name: string) => {
    const item = inventoryItems.find(i => i.name.toLowerCase() === name.toLowerCase())
    return item ? item.quantity : 0
  }

  const showFeedback = (success: boolean, msg: string) => {
    if (success) {
      setActionSuccess(msg)
      setActionError(null)
      setTimeout(() => setActionSuccess(null), 4000)
    } else {
      setActionError(msg)
      setActionSuccess(null)
      setTimeout(() => setActionError(null), 5000)
    }
  }

  // Ações de execução
  const handleUnlock = () => {
    unlockMutation.mutate(action.id, {
      onSuccess: () => showFeedback(true, 'Área de execução destrancada com sucesso!'),
      onError: (err) => showFeedback(false, err.message || 'Erro ao destrancar execução.')
    })
  }

  const handleTriageClothesSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const qty = parseInt(clothesQty, 10)
    if (isNaN(qty) || qty <= 0) {
      showFeedback(false, 'A quantidade deve ser maior que zero.')
      return
    }
    triageClothesMutation.mutate({ sourceQuantity: qty, targetType: clothesTarget }, {
      onSuccess: () => {
        showFeedback(true, `Triagem concluída: ${qty} sacos triados para ${clothesTarget}!`)
        setClothesQty('1')
      },
      onError: (err) => showFeedback(false, err.message || 'Erro ao triar roupas.')
    })
  }

  const handleAssembleHygieneSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const qty = parseInt(hygieneQty, 10)
    if (isNaN(qty) || qty <= 0) {
      showFeedback(false, 'A quantidade deve ser maior que zero.')
      return
    }
    assembleHygieneMutation.mutate({ quantity: qty, bagSize: hygieneSize }, {
      onSuccess: () => {
        showFeedback(true, `${qty} Kits de Higiene montados com sucesso!`)
        setHygieneQty('1')
      },
      onError: (err) => showFeedback(false, err.message || 'Erro ao montar kits.')
    })
  }

  const handleAssembleCestasSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const qty = parseInt(cestasQty, 10)
    if (isNaN(qty) || qty <= 0) {
      showFeedback(false, 'A quantidade deve ser maior que zero.')
      return
    }
    assembleCestasMutation.mutate({ quantity: qty }, {
      onSuccess: () => {
        showFeedback(true, `${qty} Cestas Básicas montadas com sucesso!`)
        setCestasQty('1')
      },
      onError: (err) => showFeedback(false, err.message || 'Erro ao montar cestas.')
    })
  }

  const handleAssembleQuentinhasSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const qtyProduced = parseInt(quentinhaProduced, 10)
    if (isNaN(qtyProduced) || qtyProduced <= 0) {
      showFeedback(false, 'A quantidade produzida deve ser maior que zero.')
      return
    }

    const ingredientsList = [
      { itemName: 'Arroz', quantity: parseFloat(quentinhaArroz) || 0, unit: 'kg' },
      { itemName: 'Feijão', quantity: parseFloat(quentinhaFeijao) || 0, unit: 'kg' },
      { itemName: 'Macarrão', quantity: parseFloat(quentinhaMacarrao) || 0, unit: 'kg' },
      { itemName: 'Frango', quantity: parseFloat(quentinhaFrango) || 0, unit: 'kg' },
      { itemName: 'Molho de tomate', quantity: parseFloat(quentinhaMolho) || 0, unit: 'unidades' },
    ].filter(i => i.quantity > 0)

    if (ingredientsList.length === 0) {
      showFeedback(false, 'Pelo menos um ingrediente deve ser informado com quantidade positiva.')
      return
    }

    assembleQuentinhasMutation.mutate({ ingredients: ingredientsList, quentinhasProduced: qtyProduced }, {
      onSuccess: () => {
        showFeedback(true, `${qtyProduced} Quentinhas produzidas com sucesso!`)
        setQuentinhaArroz('')
        setQuentinhaFeijao('')
        setQuentinhaMacarrao('')
        setQuentinhaFrango('')
        setQuentinhaMolho('')
        setQuentinhaProduced('10')
      },
      onError: (err) => showFeedback(false, err.message || 'Erro ao produzir quentinhas.')
    })
  }

  const handleDistributeSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const data: DistributeItemsRequest = {
      clothesBags: [
        { type: 'Masculino', quantity: parseInt(distClothesMasculino, 10) || 0 },
        { type: 'Feminino', quantity: parseInt(distClothesFeminino, 10) || 0 },
        { type: 'Infantil Masculino', quantity: parseInt(distClothesInfantilM, 10) || 0 },
        { type: 'Infantil Feminino', quantity: parseInt(distClothesInfantilF, 10) || 0 },
        { type: 'Roupa de Frio Masculino', quantity: parseInt(distClothesFrioMasculino, 10) || 0 },
        { type: 'Roupa de Frio Feminino', quantity: parseInt(distClothesFrioFeminino, 10) || 0 },
      ].filter(b => b.quantity > 0),
      quentinhas: parseInt(distQuentinhas, 10) || 0,
      cestasBasicas: parseInt(distCestas, 10) || 0,
      waterBottles: parseInt(distWater, 10) || 0,
      hygieneKits: parseInt(distHygiene, 10) || 0,
      absorbentKits: parseInt(distAbsorbent, 10) || 0,
      toiletPaperKits: parseInt(distToiletPaper, 10) || 0,
    }

    const hasAnyDistribution = data.quentinhas > 0 || data.cestasBasicas > 0 || data.waterBottles > 0 ||
      data.hygieneKits > 0 || data.absorbentKits > 0 || data.toiletPaperKits > 0 ||
      (data.clothesBags && data.clothesBags.length > 0)

    if (!hasAnyDistribution) {
      showFeedback(false, 'Preencha pelo menos um item com quantidade positiva para distribuir.')
      return
    }

    distributeMutation.mutate({ actionId: action.id, data }, {
      onSuccess: () => {
        showFeedback(true, 'Distribuição registrada e estoque atualizado com sucesso!')
        setDistClothesMasculino('')
        setDistClothesFeminino('')
        setDistClothesInfantilM('')
        setDistClothesInfantilF('')
        setDistClothesFrioMasculino('')
        setDistClothesFrioFeminino('')
        setDistQuentinhas('')
        setDistCestas('')
        setDistWater('')
        setDistHygiene('')
        setDistAbsorbent('')
        setDistToiletPaper('')
      },
      onError: (err) => showFeedback(false, err.message || 'Erro ao registrar distribuição.')
    })
  }

  // Lógica de visualização
  const isTerminated = action.status === 'Completed' || action.status === 'Cancelled'
  const showExecutionTab = action.status === 'Confirmed' || action.status === 'Completed'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-xs animate-fadeIn">
      <div className={`bg-white rounded-2xl w-full overflow-hidden border shadow-xl max-h-[92vh] flex flex-col transition-all duration-300 ${
        modalTab === 'execution' ? 'max-w-4xl' : 'max-w-lg'
      }`}>
        
        {/* Top Header */}
        <div className="flex justify-between items-center p-5 border-b border-neutral-100 bg-neutral-50/50">
          <div className="flex items-center gap-2">
            <h3 className="font-extrabold text-neutral-900 text-sm">{action.title}</h3>
            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${getStatusColor(action.status)}`}>
              {action.status === 'Draft' ? 'Rascunho' : action.status === 'Confirmed' ? 'Confirmada' : action.status === 'Completed' ? 'Concluída' : 'Cancelada'}
            </span>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-neutral-200 rounded-lg cursor-pointer">
            <X className="h-4 w-4 text-neutral-400" />
          </button>
        </div>

        {/* Tab Selector inside Modal (only for Confirmed / Completed actions) */}
        {showExecutionTab && (
          <div className="flex border-b border-neutral-250 bg-neutral-50 px-5">
            <button
              onClick={() => setModalTab('details')}
              className={`py-3 px-4 text-xs font-bold border-b-2 transition-all cursor-pointer ${
                modalTab === 'details' 
                  ? 'border-emerald-700 text-emerald-800' 
                  : 'border-transparent text-neutral-500 hover:text-neutral-900'
              }`}
            >
              Detalhes & Metas
            </button>
            <button
              onClick={() => {
                setModalTab('execution')
                // Se a ação for completed, joga direto para o relatório
                if (action.status === 'Completed') {
                  setExecSubTab('history')
                }
              }}
              className={`py-3 px-4 text-xs font-bold border-b-2 transition-all cursor-pointer ${
                modalTab === 'execution' 
                  ? 'border-emerald-700 text-emerald-800' 
                  : 'border-transparent text-neutral-500 hover:text-neutral-900'
              }`}
            >
              {action.status === 'Completed' ? 'Histórico do Ciclo' : 'Execução da Ação (Campo)'}
            </button>
          </div>
        )}

        {/* Error / Success Feedback Banners */}
        {actionError && (
          <div className="bg-red-50 border-b border-red-200 text-red-800 text-xs px-5 py-3 flex items-center gap-2 animate-fadeIn">
            <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            <span>{actionError}</span>
          </div>
        )}
        {actionSuccess && (
          <div className="bg-emerald-50 border-b border-emerald-200 text-emerald-800 text-xs px-5 py-3 flex items-center gap-2 animate-fadeIn">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-grow">
          {modalTab === 'details' ? (
            /* DETALHES E METAS (Legacy View) */
            <div className="space-y-6 animate-fadeIn">
              {action.description && (
                <p className="text-xs text-neutral-600 leading-relaxed bg-neutral-50 p-3 rounded-xl border border-neutral-100">
                  {action.description}
                </p>
              )}

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="flex items-center gap-2 bg-neutral-50/60 p-2.5 rounded-xl border border-neutral-100/50">
                  <Calendar className="h-4 w-4 text-emerald-700 shrink-0" />
                  <div>
                    <p className="text-[9px] font-semibold text-neutral-400 uppercase tracking-wider">Agendado para</p>
                    <p className="font-bold text-neutral-800">{action.scheduledDate.split('-').reverse().join('/')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 bg-neutral-50/60 p-2.5 rounded-xl border border-neutral-100/50">
                  <User className="h-4 w-4 text-emerald-700 shrink-0" />
                  <div>
                    <p className="text-[9px] font-semibold text-neutral-400 uppercase tracking-wider">Criado por</p>
                    <p className="font-bold text-neutral-800 line-clamp-1">{action.createdByName}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Progresso de Insumos</h4>
                {categories.map((cat) => {
                  let current = 0;
                  if (cat.key === 'Food') {
                    current = inventoryItems
                      .filter((item) => item.category === 'Food')
                      .reduce((sum, item) => sum + item.quantity, 0);
                  } else if (cat.key === 'HygieneKits') {
                    current = inventoryItems
                      .filter((item) => item.name === 'Kit de Higiene')
                      .reduce((sum, item) => sum + item.quantity, 0);
                  } else if (cat.key === 'Clothes') {
                    current = inventoryItems
                      .filter((item) => item.category === 'Clothes' && item.name !== 'Saco de Roupas - Não Triado')
                      .reduce((sum, item) => sum + item.quantity, 0);
                  } else if (cat.key === 'Money') {
                    current = donations
                      .filter((d) => d.category === 'Money')
                      .reduce((sum, d) => sum + (d.monetaryValue || 0), 0);
                  }

                  const pct = Math.min(100, Math.round((current / cat.target) * 100))

                  return (
                    <div key={cat.key} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-neutral-700 flex items-center gap-1">
                          <span>{cat.icon}</span> {cat.label}
                        </span>
                        <span className="text-neutral-500">
                          {cat.key === 'Money' ? `R$ ${current.toFixed(2)}` : `${current} ${cat.unit}`} de{' '}
                          {cat.key === 'Money' ? `R$ ${cat.target}` : `${cat.target} ${cat.unit}`} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full bg-neutral-100 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-2 rounded-full transition-all duration-500 ${pct >= 100 ? 'bg-emerald-600' : pct >= 55 ? 'bg-amber-500' : 'bg-red-500'}`}
                          style={{ width: `${pct}%` }}
                        ></div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          ) : (
            /* EXECUÇÃO / HISTÓRICO DE CAMPO (Nova Seção Módulo 6/7) */
            <div className="space-y-6 animate-fadeIn">
              {loadingExec ? (
                <div className="py-20 flex flex-col justify-center items-center gap-3 text-xs text-neutral-400 font-semibold">
                  <Loader2 className="h-5 w-5 animate-spin text-emerald-700" />
                  Carregando execução física...
                </div>
              ) : !execHistory?.isExecutionUnlocked && action.status !== 'Completed' ? (
                /* EXECUÇÃO TRANCADA */
                <div className="py-8 text-center max-w-lg mx-auto space-y-5">
                  <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex flex-col items-center gap-3">
                    <Lock className="h-10 w-10 text-rose-600 animate-pulse" />
                    <div>
                      <h4 className="text-sm font-bold text-rose-950">Área de Execução Trancada</h4>
                      <p className="text-xs text-rose-800 mt-1 leading-relaxed">
                        Esta área está trancada. É necessário que o Super-Admin destranque a execução para iniciar os registros de campo.
                      </p>
                    </div>
                  </div>

                  {isSuperAdmin && (
                    <button
                      onClick={handleUnlock}
                      disabled={unlockMutation.isPending}
                      className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow hover:shadow-emerald-700/10 transition-all flex items-center justify-center gap-1.5 mx-auto cursor-pointer"
                    >
                      {unlockMutation.isPending ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Unlock className="h-4 w-4" />
                      )}
                      Destrancar Execução
                    </button>
                  )}
                </div>
              ) : (
                /* EXECUÇÃO DESTRANCADA - TABELAS E FORMULÁRIOS */
                <div className="space-y-6">
                  {/* Seletor de Sub-abas da Execução (Apenas se não concluído) */}
                  {action.status !== 'Completed' && (
                    <div className="flex space-x-1.5 bg-neutral-100 p-1 rounded-xl max-w-md">
                      <button
                        onClick={() => setExecSubTab('triage')}
                        className={`flex-1 py-1.5 text-center text-xs font-bold rounded-lg transition-all cursor-pointer ${
                          execSubTab === 'triage' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-500 hover:text-neutral-950'
                        }`}
                      >
                        Triagem e Produção
                      </button>
                      <button
                        onClick={() => setExecSubTab('distribution')}
                        className={`flex-1 py-1.5 text-center text-xs font-bold rounded-lg transition-all cursor-pointer ${
                          execSubTab === 'distribution' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-500 hover:text-neutral-950'
                        }`}
                      >
                        Saída para Ação
                      </button>
                      <button
                        onClick={() => setExecSubTab('history')}
                        className={`flex-1 py-1.5 text-center text-xs font-bold rounded-lg transition-all cursor-pointer ${
                          execSubTab === 'history' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-500 hover:text-neutral-950'
                        }`}
                      >
                        Histórico do Ciclo
                      </button>
                    </div>
                  )}

                  {/* ABA 1: TRIAGEM E PRODUÇÃO */}
                  {execSubTab === 'triage' && action.status !== 'Completed' && (
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-fadeIn">
                      {/* Menu Interno de Produção */}
                      <div className="md:col-span-1 flex flex-col space-y-1 bg-neutral-50 p-2 rounded-xl border border-neutral-200/50 h-fit">
                        {[
                          { key: 'clothes', label: 'Triar Roupas' },
                          { key: 'hygiene', label: 'Montar Kits Higiene' },
                          { key: 'cestas', label: 'Montar Cestas Básicas' },
                          { key: 'quentinhas', label: 'Montar Quentinhas' },
                        ].map((sub) => (
                          <button
                            key={sub.key}
                            onClick={() => setTriageSubTab(sub.key as any)}
                            className={`px-3 py-2 text-left text-xs font-bold rounded-lg transition-all cursor-pointer ${
                              triageSubTab === sub.key ? 'bg-emerald-700 text-white shadow-xs' : 'text-neutral-600 hover:bg-neutral-200/50'
                            }`}
                          >
                            {sub.label}
                          </button>
                        ))}
                      </div>

                      {/* Conteúdo de Produção Dinâmico */}
                      <div className="md:col-span-3 bg-white p-5 rounded-xl border border-neutral-200/60 shadow-xs">
                        
                        {/* FORM 1: TRIAGEM DE ROUPAS */}
                        {triageSubTab === 'clothes' && (
                          <form onSubmit={handleTriageClothesSubmit} className="space-y-4">
                            <div>
                              <h4 className="text-xs font-extrabold text-neutral-800">Triagem de Sacos de Roupa</h4>
                              <p className="text-[10px] text-neutral-400 mt-0.5">
                                Consome sacos do estoque de "Não Triados" e envia para categorias específicas.
                              </p>
                            </div>

                            <div className="p-3 bg-amber-50/50 border border-amber-200/40 rounded-xl text-xs text-amber-900 font-semibold flex items-center justify-between">
                              <span>Disponível em "Não Triado":</span>
                              <span className="font-extrabold">{getStockQty('Saco de Roupas - Não Triado')} sacos</span>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Quantidade de Sacos</label>
                                <input
                                  type="number"
                                  min="1"
                                  required
                                  value={clothesQty}
                                  onChange={(e) => setClothesQty(e.target.value)}
                                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Tipo Destino</label>
                                <select
                                  value={clothesTarget}
                                  onChange={(e) => setClothesTarget(e.target.value as any)}
                                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                                >
                                  <option value="Masculino">Masculino</option>
                                  <option value="Feminino">Feminino</option>
                                  <option value="Infantil Masculino">Infantil Masculino</option>
                                  <option value="Infantil Feminino">Infantil Feminino</option>
                                  <option value="Roupa de Frio Masculino">Roupa de Frio Masculino</option>
                                  <option value="Roupa de Frio Feminino">Roupa de Frio Feminino</option>
                                </select>
                              </div>
                            </div>

                            <button
                              type="submit"
                              disabled={triageClothesMutation.isPending}
                              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                              {triageClothesMutation.isPending && <Loader2 className="h-3 w-3 animate-spin" />}
                              Registrar Triagem
                            </button>
                          </form>
                        )}

                        {/* FORM 2: MONTAGEM DE KITS HIGIENE */}
                        {triageSubTab === 'hygiene' && (
                          <form onSubmit={handleAssembleHygieneSubmit} className="space-y-4">
                            <div>
                              <h4 className="text-xs font-extrabold text-neutral-800">Montar Kits de Higiene</h4>
                              <p className="text-[10px] text-neutral-400 mt-0.5">
                                Consome: 1 Sabonete + 1 Escova + 1 Pasta de dente + 1 Saco para Kit por kit produzido.
                              </p>
                            </div>

                            {/* Detalhes de estoque dos ingredientes */}
                            <div className="bg-neutral-50 border border-neutral-100 p-3 rounded-xl grid grid-cols-2 gap-2 text-[10px] text-neutral-500 font-semibold">
                              <div>Sabonete: <span className="text-neutral-800 font-bold">{getStockQty('Sabonete')} un</span></div>
                              <div>Escova de dentes: <span className="text-neutral-800 font-bold">{getStockQty('Escova de dentes')} un</span></div>
                              <div>Pasta de dente: <span className="text-neutral-800 font-bold">{getStockQty('Pasta de dente')} un</span></div>
                              <div>Saco para Kit - Grande: <span className="text-neutral-800 font-bold">{getStockQty('Saco para Kit - Grande')} un</span></div>
                              <div>Saco para Kit - Pequeno: <span className="text-neutral-800 font-bold">{getStockQty('Saco para Kit - Pequeno')} un</span></div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Quantidade de Kits</label>
                                <input
                                  type="number"
                                  min="1"
                                  required
                                  value={hygieneQty}
                                  onChange={(e) => setHygieneQty(e.target.value)}
                                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:outline-none"
                                />
                              </div>
                              <div>
                                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Tamanho da Sacola</label>
                                <select
                                  value={hygieneSize}
                                  onChange={(e) => setHygieneSize(e.target.value as any)}
                                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:outline-none"
                                >
                                  <option value="Grande">Grande</option>
                                  <option value="Pequeno">Pequeno</option>
                                </select>
                              </div>
                            </div>

                            <button
                              type="submit"
                              disabled={assembleHygieneMutation.isPending}
                              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                              {assembleHygieneMutation.isPending && <Loader2 className="h-3 w-3 animate-spin" />}
                              Montar Kits
                            </button>
                          </form>
                        )}

                        {/* FORM 3: MONTAGEM DE CESTAS BÁSICAS */}
                        {triageSubTab === 'cestas' && (
                          <form onSubmit={handleAssembleCestasSubmit} className="space-y-4">
                            <div>
                              <h4 className="text-xs font-extrabold text-neutral-800">Montar Cestas Básicas</h4>
                              <p className="text-[10px] text-neutral-400 mt-0.5">
                                Consome: 1 Macarrão + 1 Arroz + 1 Feijão + 1 Açúcar + 1 Farinha + 1 Sal + 1 Óleo por cesta produzida.
                              </p>
                            </div>

                            {/* Detalhes de estoque dos ingredientes */}
                            <div className="bg-neutral-50 border border-neutral-100 p-3 rounded-xl grid grid-cols-3 gap-2 text-[10px] text-neutral-500 font-semibold">
                              <div>Arroz: <span className="text-neutral-800 font-bold">{getStockQty('Arroz')} kg</span></div>
                              <div>Feijão: <span className="text-neutral-800 font-bold">{getStockQty('Feijão')} kg</span></div>
                              <div>Macarrão: <span className="text-neutral-800 font-bold">{getStockQty('Macarrão')} kg</span></div>
                              <div>Açúcar: <span className="text-neutral-800 font-bold">{getStockQty('Açúcar')} kg</span></div>
                              <div>Farinha: <span className="text-neutral-800 font-bold">{getStockQty('Farinha')} kg</span></div>
                              <div>Sal: <span className="text-neutral-800 font-bold">{getStockQty('Sal')} kg</span></div>
                              <div>Óleo: <span className="text-neutral-800 font-bold">{getStockQty('Óleo')} unidades</span></div>
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Quantidade de Cestas</label>
                              <input
                                type="number"
                                min="1"
                                required
                                value={cestasQty}
                                onChange={(e) => setCestasQty(e.target.value)}
                                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:outline-none max-w-xs"
                              />
                            </div>

                            <button
                              type="submit"
                              disabled={assembleCestasMutation.isPending}
                              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                              {assembleCestasMutation.isPending && <Loader2 className="h-3 w-3 animate-spin" />}
                              Montar Cestas
                            </button>
                          </form>
                        )}

                        {/* FORM 4: MONTAGEM DE QUENTINHAS */}
                        {triageSubTab === 'quentinhas' && (
                          <form onSubmit={handleAssembleQuentinhasSubmit} className="space-y-4">
                            <div>
                              <h4 className="text-xs font-extrabold text-neutral-800">Montagem de Quentinhas</h4>
                              <p className="text-[10px] text-neutral-400 mt-0.5">
                                Informe os ingredientes consumidos do inventário e a quantidade final produzida de quentinhas.
                              </p>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                              {[
                                { name: 'Arroz', val: quentinhaArroz, set: setQuentinhaArroz, unit: 'kg' },
                                { name: 'Feijão', val: quentinhaFeijao, set: setQuentinhaFeijao, unit: 'kg' },
                                { name: 'Macarrão', val: quentinhaMacarrao, set: setQuentinhaMacarrao, unit: 'kg' },
                                { name: 'Frango', val: quentinhaFrango, set: setQuentinhaFrango, unit: 'kg' },
                                { name: 'Molho de tomate', val: quentinhaMolho, set: setQuentinhaMolho, unit: 'un' },
                              ].map((ing) => (
                                <div key={ing.name} className="p-2.5 bg-neutral-50 border border-neutral-200 rounded-xl">
                                  <label className="block text-[9px] font-extrabold text-neutral-500 uppercase truncate" title={ing.name}>
                                    {ing.name}
                                  </label>
                                  <input
                                    type="number"
                                    step="any"
                                    placeholder="Qtd"
                                    value={ing.val}
                                    onChange={(e) => ing.set(e.target.value)}
                                    className="w-full bg-white border border-neutral-200 rounded-lg px-2 py-1 text-xs focus:outline-none mt-1.5 text-center font-bold text-neutral-700"
                                  />
                                  <span className="block text-[8px] text-neutral-400 text-center font-semibold mt-1">
                                    Disponível: {getStockQty(ing.name)} {ing.unit}
                                  </span>
                                </div>
                              ))}
                            </div>

                            <div>
                              <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Quentinhas Produzidas</label>
                              <input
                                type="number"
                                min="1"
                                required
                                value={quentinhaProduced}
                                onChange={(e) => setQuentinhaProduced(e.target.value)}
                                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2 text-xs focus:outline-none max-w-xs"
                              />
                            </div>

                            <button
                              type="submit"
                              disabled={assembleQuentinhasMutation.isPending}
                              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                            >
                              {assembleQuentinhasMutation.isPending && <Loader2 className="h-3 w-3 animate-spin" />}
                              Lançar Produção
                            </button>
                          </form>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ABA 2: SAÍDA PARA AÇÃO (DISTRIBUIÇÃO) */}
                  {execSubTab === 'distribution' && action.status !== 'Completed' && (
                    <form onSubmit={handleDistributeSubmit} className="bg-white p-6 rounded-xl border border-neutral-200/60 shadow-xs space-y-6 animate-fadeIn">
                      <div>
                        <h4 className="text-xs font-extrabold text-neutral-800">Saída de Insumos para Ação Social</h4>
                        <p className="text-[10px] text-neutral-400 mt-0.5">
                          Registre as quantidades físicas de produtos levados para distribuição em campo. O estoque correspondente será deduzido instantaneamente.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
                        {[
                          { label: 'Sacos de Roupa - Masculino', value: distClothesMasculino, set: setDistClothesMasculino, unit: 'sacos', stockKey: 'Saco de Roupas - Masculino' },
                          { label: 'Sacos de Roupa - Feminino', value: distClothesFeminino, set: setDistClothesFeminino, unit: 'sacos', stockKey: 'Saco de Roupas - Feminino' },
                          { label: 'Sacos de Roupa - Infantil M', value: distClothesInfantilM, set: setDistClothesInfantilM, unit: 'sacos', stockKey: 'Saco de Roupas - Infantil Masculino' },
                          { label: 'Sacos de Roupa - Infantil F', value: distClothesInfantilF, set: setDistClothesInfantilF, unit: 'sacos', stockKey: 'Saco de Roupas - Infantil Feminino' },
                          { label: 'Sacos de Roupa - Frio Masculino', value: distClothesFrioMasculino, set: setDistClothesFrioMasculino, unit: 'sacos', stockKey: 'Saco de Roupas - Roupa de Frio Masculino' },
                          { label: 'Sacos de Roupa - Frio Feminino', value: distClothesFrioFeminino, set: setDistClothesFrioFeminino, unit: 'sacos', stockKey: 'Saco de Roupas - Roupa de Frio Feminino' },
                          { label: 'Quentinhas', value: distQuentinhas, set: setDistQuentinhas, unit: 'unidades', stockKey: 'Quentinha' },
                          { label: 'Cestas Básicas', value: distCestas, set: setDistCestas, unit: 'unidades', stockKey: 'Cesta Básica' },
                          { label: 'Garrafas de Água', value: distWater, set: setDistWater, unit: 'unidades', stockKey: 'Garrafa de água' },
                          { label: 'Kits de Higiene', value: distHygiene, set: setDistHygiene, unit: 'unidades', stockKey: 'Kit de Higiene' },
                          { label: 'Kits de Absorvente', value: distAbsorbent, set: setDistAbsorbent, unit: 'unidades', stockKey: 'Kit de absorvente' },
                          { label: 'Kits de Papel Higiênico', value: distToiletPaper, set: setDistToiletPaper, unit: 'unidades', stockKey: 'Kit de papel higiênico' },
                        ].map((item) => {
                          const stock = getStockQty(item.stockKey)
                          return (
                            <div key={item.label} className="p-3 bg-neutral-50/50 border border-neutral-200 rounded-xl space-y-1.5">
                              <label className="block text-[10px] font-bold text-neutral-600 truncate" title={item.label}>
                                {item.label}
                              </label>
                              <input
                                type="number"
                                min="0"
                                placeholder="0"
                                value={item.value}
                                onChange={(e) => item.set(e.target.value)}
                                className="w-full bg-white border border-neutral-250 rounded-lg px-2.5 py-1.5 text-xs font-bold text-neutral-700 text-center focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                              />
                              <div className="flex justify-between text-[9px] text-neutral-400 font-semibold px-0.5">
                                <span>Estoque: {stock} {item.unit}</span>
                              </div>
                            </div>
                          )
                        })}
                      </div>

                      <button
                        type="submit"
                        disabled={distributeMutation.isPending}
                        className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {distributeMutation.isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        Lançar Saída de Distribuição
                      </button>
                    </form>
                  )}

                  {/* ABA 3: HISTÓRICO DO CICLO E RELATÓRIO FINANCEIRO (Mód 7) */}
                  {execSubTab === 'history' && (
                    <div className="space-y-6 animate-fadeIn">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Card: Custo do Ciclo Financeiro */}
                        <div className="md:col-span-1 bg-gradient-to-r from-emerald-800 to-emerald-950 text-white p-5 rounded-2xl shadow-sm border border-emerald-700/20 flex flex-col justify-between h-32">
                          <div className="flex justify-between items-start">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-200">Custo do Ciclo (2 Meses)</span>
                            <TrendingDown className="h-5 w-5 text-emerald-300" />
                          </div>
                          <div>
                            <h3 className="text-2xl font-black">
                              R$ {(execHistory?.financialCycleCost ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </h3>
                            <p className="text-[9px] text-emerald-300 mt-1 leading-relaxed">
                              Soma de todas as saídas ocorridas na janela de preparação.
                            </p>
                          </div>
                        </div>

                        {/* Card Informações Adicionais */}
                        <div className="md:col-span-2 bg-neutral-50 p-5 rounded-2xl border border-neutral-200 flex items-center space-x-3 h-32">
                          <History className="h-8 w-8 text-neutral-400 shrink-0" />
                          <div className="text-xs text-neutral-600 leading-relaxed">
                            <h4 className="font-bold text-neutral-800 text-xs">Resumo Estatístico Consolidado</h4>
                            <p className="mt-1">
                              Esta aba exibe a quantidade exata de insumos físicos que foram retirados de estoque e distribuídos na data de realização desta Ação Social.
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Tabela de Insumos Distribuídos */}
                      <div className="bg-white rounded-xl border border-neutral-200/85 overflow-hidden">
                        <div className="p-4 bg-neutral-50 border-b border-neutral-200 font-bold text-neutral-800 text-xs">
                          Insumos Distribuídos em Campo
                        </div>
                        <div className="divide-y divide-neutral-100">
                          {[
                            { label: 'Sacos de Roupa - Masculino', qty: execHistory?.clothesBagsMasculinoDistributed ?? 0, unit: 'sacos' },
                            { label: 'Sacos de Roupa - Feminino', qty: execHistory?.clothesBagsFemininoDistributed ?? 0, unit: 'sacos' },
                            { label: 'Sacos de Roupa - Infantil Masculino', qty: execHistory?.clothesBagsInfantilMDistributed ?? 0, unit: 'sacos' },
                            { label: 'Sacos de Roupa - Infantil Feminino', qty: execHistory?.clothesBagsInfantilFDistributed ?? 0, unit: 'sacos' },
                            { label: 'Sacos de Roupa - Frio Masculino', qty: execHistory?.clothesBagsFrioMasculinoDistributed ?? 0, unit: 'sacos' },
                            { label: 'Sacos de Roupa - Frio Feminino', qty: execHistory?.clothesBagsFrioFemininoDistributed ?? 0, unit: 'sacos' },
                            { label: 'Quentinhas Entregues', qty: execHistory?.quentinhasDistributed ?? 0, unit: 'unidades' },
                            { label: 'Cestas Básicas Entregues', qty: execHistory?.cestasBasicasDistributed ?? 0, unit: 'unidades' },
                            { label: 'Garrafas de Água Levadas', qty: execHistory?.waterBottlesDistributed ?? 0, unit: 'unidades' },
                            { label: 'Kits de Higiene Completos', qty: execHistory?.hygieneKitsDistributed ?? 0, unit: 'unidades' },
                            { label: 'Kits de Absorvente', qty: execHistory?.absorbentKitsDistributed ?? 0, unit: 'unidades' },
                            { label: 'Kits de Papel Higiênico', qty: execHistory?.toiletPaperKitsDistributed ?? 0, unit: 'unidades' },
                          ].map((item, idx) => (
                            <div key={idx} className="p-3.5 flex justify-between items-center text-xs hover:bg-neutral-50/50 transition-colors">
                              <span className="font-semibold text-neutral-700">{item.label}</span>
                              <span className="font-extrabold text-neutral-900 bg-neutral-100 px-3 py-1 rounded-full text-[11px]">
                                {item.qty} {item.unit}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Actions (Only for details tab) */}
        {modalTab === 'details' && isLeaderOrAdmin && (
          <div className="p-4 border-t border-neutral-100 bg-neutral-50 flex flex-wrap gap-2 justify-between items-center">
            <div className="flex gap-2">
              {action.status === 'Draft' && (
                <>
                  <button
                    disabled={isSubmittingStatus}
                    onClick={() => onUpdateStatus('Confirmed')}
                    className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5" /> Confirmar
                  </button>
                  <button
                    disabled={isSubmittingStatus}
                    onClick={() => onUpdateStatus('Cancelled')}
                    className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Ban className="h-3.5 w-3.5" /> Cancelar
                  </button>
                </>
              )}

              {action.status === 'Confirmed' && (
                <>
                  <button
                    disabled={isSubmittingStatus}
                    onClick={() => onUpdateStatus('Completed')}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Archive className="h-3.5 w-3.5" /> Concluir
                  </button>
                  <button
                    disabled={isSubmittingStatus}
                    onClick={() => onUpdateStatus('Draft')}
                    className="px-3 py-1.5 bg-neutral-200 hover:bg-neutral-300 text-neutral-700 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    Rascunho
                  </button>
                  <button
                    disabled={isSubmittingStatus}
                    onClick={() => onUpdateStatus('Cancelled')}
                    className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Ban className="h-3.5 w-3.5" /> Cancelar
                  </button>
                </>
              )}
            </div>

            {!isTerminated && (
              <button
                onClick={onEdit}
                className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Edit2 className="h-3.5 w-3.5" /> Editar
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
