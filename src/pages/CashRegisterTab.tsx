import { useState } from 'react'
import { useAuthStore } from '../store/authStore'
import { 
  useCashRegisterTransactions, 
  useCashRegisterSummary, 
  useCreateFinancialTransaction,
  type PurchaseItemRequest
} from '../hooks/useCashRegister'
import { 
  Coins, 
  TrendingUp, 
  TrendingDown, 
  Plus, 
  Trash2, 
  Loader2, 
  Calendar, 
  FileText, 
  ShoppingCart, 
  AlertCircle, 
  CheckCircle,
  ChevronDown,
  ChevronUp,
  ChevronLeft,
  ChevronRight,
  Package
} from 'lucide-react'

// Categoria do Inventário amigável para exibição
const categoryTranslations: Record<string, string> = {
  Food: 'Alimento',
  Clothes: 'Roupa',
  Hygiene: 'Higiene',
  PaperStationery: 'Papelaria',
  DogFood: 'Ração de Cachorro',
  KitBags: 'Saco para Kit',
  AssembledKits: 'Kit Completo',
}

export function CashRegisterTab() {
  const { user } = useAuthStore()
  const isSuperAdmin = user?.role === 'SuperAdmin'

  // Estados dos filtros
  const [filterType, setFilterType] = useState<string>('Todos')
  const [filterFromDate, setFilterFromDate] = useState<string>('')
  const [filterToDate, setFilterToDate] = useState<string>('')

  // Estados do formulário de transação
  const [txType, setTxType] = useState<'Inflow' | 'Outflow'>('Inflow')
  const [amount, setAmount] = useState<string>('')
  const [donorName, setDonorName] = useState<string>('')
  const [outflowOrigin, setOutflowOrigin] = useState<'Market' | 'Other'>('Market')
  const [description, setDescription] = useState<string>('')
  
  // Itens de compra dinâmica (se tipo Outflow e origem Market)
  const [purchaseItems, setPurchaseItems] = useState<PurchaseItemRequest[]>([
    { itemName: '', category: 'Food', quantity: 1, unit: 'kg' }
  ])

  // Estados de feedback visual
  const [successMsg, setSuccessMsg] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // Estado para transação expandida no histórico
  const [expandedTxId, setExpandedTxId] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState<number>(1)

  // Queries e Mutations
  const { data: summary, isLoading: loadingSummary } = useCashRegisterSummary()
  const { data: transactionsResult, isLoading: loadingTransactions } = useCashRegisterTransactions({
    type: filterType,
    fromDate: filterFromDate,
    toDate: filterToDate,
    pageNumber: currentPage,
    pageSize: 3
  })

  const transactions = transactionsResult?.items ?? []
  const totalCount = transactionsResult?.totalCount ?? 0
  const totalPages = transactionsResult?.totalPages ?? 1
  const createTxMutation = useCreateFinancialTransaction()

  // Adicionar item na lista de compras
  const addPurchaseItem = () => {
    setPurchaseItems([...purchaseItems, { itemName: '', category: 'Food', quantity: 1, unit: 'kg' }])
  }

  // Remover item da lista de compras
  const removePurchaseItem = (index: number) => {
    const updated = purchaseItems.filter((_, idx) => idx !== index)
    setPurchaseItems(updated.length > 0 ? updated : [{ itemName: '', category: 'Food', quantity: 1, unit: 'kg' }])
  }

  // Atualizar campo de item de compra
  const updatePurchaseItem = (index: number, field: keyof PurchaseItemRequest, value: any) => {
    const updated = [...purchaseItems]
    if (field === 'category') {
      const cat = value
      let unit = 'unidades'
      if (cat === 'Clothes') unit = 'sacos'
      else if (cat === 'Food' || cat === 'DogFood') unit = 'kg'
      updated[index] = { ...updated[index], category: cat, unit, itemName: '' }
    } else if (field === 'itemName') {
      let unit = updated[index].unit
      if (updated[index].category === 'Food') {
        const val = value
        if (val === 'Molho de Tomate' || val === 'Óleo') {
          unit = 'unidades'
        } else {
          unit = 'kg'
        }
      }
      updated[index] = { ...updated[index], itemName: value, unit }
    } else {
      updated[index] = { ...updated[index], [field]: value }
    }
    setPurchaseItems(updated)
  }

  // Limpar formulário
  const resetForm = () => {
    setAmount('')
    setDonorName('')
    setDescription('')
    setOutflowOrigin('Market')
    setPurchaseItems([{ itemName: '', category: 'Food', quantity: 1, unit: 'kg' }])
  }

  // Submissão de Transação
  const handleRegisterTransaction = (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)
    setSuccessMsg(null)

    const parsedAmount = parseFloat(amount)
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      setErrorMsg('O valor da transação deve ser maior que zero.')
      return
    }

    if (txType === 'Inflow' && !donorName.trim()) {
      setErrorMsg('O nome do doador é obrigatório para entradas.')
      return
    }

    if (txType === 'Outflow') {
      if (outflowOrigin === 'Other' && !description.trim()) {
        setErrorMsg('A descrição é obrigatória para saídas do tipo Outro.')
        return
      }

      if (outflowOrigin === 'Market') {
        const hasInvalidItems = purchaseItems.some(i => !i.itemName.trim() || i.quantity <= 0 || !i.unit.trim())
        if (hasInvalidItems) {
          setErrorMsg('Por favor, preencha todos os campos dos itens comprados com valores válidos.')
          return
        }
      }
    }

    // Payload de criação
    const payload = {
      type: txType,
      amount: parsedAmount,
      donorName: txType === 'Inflow' ? donorName.trim() : undefined,
      origin: txType === 'Outflow' ? outflowOrigin : undefined,
      description: txType === 'Outflow' && outflowOrigin === 'Other' ? description.trim() : undefined,
      items: txType === 'Outflow' && outflowOrigin === 'Market' ? purchaseItems : undefined
    }

    createTxMutation.mutate(payload, {
      onSuccess: () => {
        setSuccessMsg('Movimentação financeira registrada com sucesso!')
        resetForm()
        setTimeout(() => setSuccessMsg(null), 3000)
      },
      onError: (err) => {
        setErrorMsg(err.message || 'Ocorreu um erro ao registrar a transação.')
      }
    })
  }

  const toggleExpandTx = (id: string) => {
    setExpandedTxId(expandedTxId === id ? null : id)
  }

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* 1. Indicadores Financeiros de Topo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Card Destaque: Saldo Atual */}
        <div className="bg-gradient-to-r from-emerald-700 to-teal-800 text-white p-6 rounded-2xl shadow-md border border-emerald-600/20 flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="text-emerald-100 text-xs font-bold uppercase tracking-wider">Saldo Líquido em Caixa</span>
            <Coins className="h-6 w-6 text-emerald-200 opacity-80" />
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight">
            {loadingSummary ? '...' : `R$ ${(summary?.netBalance ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
          </h2>
        </div>

        {/* Card: Entradas */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-200/80 flex items-center space-x-4 h-36">
          <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-600">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div>
            <span className="text-neutral-400 text-xs font-semibold uppercase tracking-wider block">Total Entradas</span>
            <h3 className="text-2xl font-extrabold text-neutral-900 mt-1">
              {loadingSummary ? '...' : `R$ ${(summary?.totalInflows ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
            </h3>
          </div>
        </div>

        {/* Card: Saídas */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-neutral-200/80 flex items-center space-x-4 h-36">
          <div className="p-3.5 rounded-xl bg-rose-50 text-rose-600">
            <TrendingDown className="h-6 w-6" />
          </div>
          <div>
            <span className="text-neutral-400 text-xs font-semibold uppercase tracking-wider block">Total Saídas</span>
            <h3 className="text-2xl font-extrabold text-neutral-900 mt-1">
              {loadingSummary ? '...' : `R$ ${(summary?.totalOutflows ?? 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`}
            </h3>
          </div>
        </div>
      </div>

      {/* Feedbacks de Operação */}
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl p-4 flex items-center gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl p-4 flex items-center gap-2.5">
          <CheckCircle className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* 2. Área Principal da Aba */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Formulário de Registro (Apenas SuperAdmin) */}
        <div className={`lg:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-neutral-200/80 h-fit ${!isSuperAdmin ? 'opacity-60 pointer-events-none' : ''}`}>
          <div className="mb-5">
            <h3 className="text-base font-bold text-neutral-900">Registrar Movimentação</h3>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              {isSuperAdmin 
                ? 'Lançamento de fluxo de entrada ou saída financeira' 
                : 'Apenas administradores do sistema (SuperAdmin) podem lançar movimentações'}
            </p>
          </div>

          <form onSubmit={handleRegisterTransaction} className="space-y-4">
            {/* Seletor Tipo */}
            <div>
              <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Tipo de Fluxo</label>
              <div className="grid grid-cols-2 gap-2 bg-neutral-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => { setTxType('Inflow'); setErrorMsg(null); }}
                  className={`py-1.5 text-center text-xs font-semibold rounded-lg transition-all ${
                    txType === 'Inflow' ? 'bg-white text-emerald-800 shadow-sm' : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  Entrada (Doação)
                </button>
                <button
                  type="button"
                  onClick={() => { setTxType('Outflow'); setErrorMsg(null); }}
                  className={`py-1.5 text-center text-xs font-semibold rounded-lg transition-all ${
                    txType === 'Outflow' ? 'bg-white text-rose-800 shadow-sm' : 'text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  Saída (Gasto)
                </button>
              </div>
            </div>

            {/* Valor */}
            <div>
              <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Valor (R$)</label>
              <input
                type="number"
                step="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Ex: 250.00"
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:bg-white transition-all"
              />
            </div>

            {/* Campos Dinâmicos p/ Entrada */}
            {txType === 'Inflow' && (
              <div className="space-y-4 animate-fadeIn">
                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Doador</label>
                  <input
                    type="text"
                    required={txType === 'Inflow'}
                    value={donorName}
                    onChange={(e) => setDonorName(e.target.value)}
                    placeholder="Nome completo do doador"
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:bg-white transition-all"
                  />
                </div>
              </div>
            )}

            {/* Campos Dinâmicos p/ Saída */}
            {txType === 'Outflow' && (
              <div className="space-y-4 animate-fadeIn">
                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Origem da Saída</label>
                  <select
                    value={outflowOrigin}
                    onChange={(e) => setOutflowOrigin(e.target.value as any)}
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:bg-white transition-all"
                  >
                    <option value="Market">Mercado (Compra de Insumos)</option>
                    <option value="Other">Outro (Gastos Gerais)</option>
                  </select>
                </div>

                {outflowOrigin === 'Other' ? (
                  <div>
                    <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Descrição do Gasto</label>
                    <textarea
                      required={outflowOrigin === 'Other'}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Ex: Gás de cozinha, frete, manutenção de equipamentos..."
                      rows={3}
                      className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:bg-white transition-all resize-none"
                    />
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Itens Comprados</label>
                      <button
                        type="button"
                        onClick={addPurchaseItem}
                        className="text-[10px] text-emerald-700 font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" /> Adicionar Item
                      </button>
                    </div>

                    <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                      {purchaseItems.map((item, idx) => (
                        <div key={idx} className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 space-y-2 relative">
                          {purchaseItems.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removePurchaseItem(idx)}
                              className="absolute top-2 right-2 text-rose-500 hover:text-rose-700 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}

                          <div>
                            {item.category === 'Food' ? (
                              <select
                                required
                                value={item.itemName}
                                onChange={(e) => updatePurchaseItem(idx, 'itemName', e.target.value)}
                                className="w-full bg-white border border-neutral-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                              >
                                <option value="">Selecione o Alimento</option>
                                <option value="Arroz">Arroz</option>
                                <option value="Frango">Frango</option>
                                <option value="Feijão">Feijão</option>
                                <option value="Macarrão">Macarrão</option>
                                <option value="Molho de Tomate">Molho de Tomate</option>
                                <option value="Farinha de Trigo">Farinha de Trigo</option>
                                <option value="Óleo">Óleo</option>
                                <option value="Açúcar">Açúcar</option>
                                <option value="Sal">Sal</option>
                              </select>
                            ) : item.category === 'KitBags' ? (
                              <select
                                required
                                value={item.itemName}
                                onChange={(e) => updatePurchaseItem(idx, 'itemName', e.target.value)}
                                className="w-full bg-white border border-neutral-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                              >
                                <option value="">Selecione o Saco para Kit</option>
                                <option value="Saco para Kit - Grande">Sacos para Kits G</option>
                                <option value="Saco para Kit - Pequeno">Sacos Para Kits P</option>
                              </select>
                            ) : item.category === 'Hygiene' ? (
                              <select
                                required
                                value={item.itemName}
                                onChange={(e) => updatePurchaseItem(idx, 'itemName', e.target.value)}
                                className="w-full bg-white border border-neutral-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                              >
                                <option value="">Selecione o Item de Higiene</option>
                                <option value="Pasta de dente">Pasta de Dente</option>
                                <option value="Sabonete">Sabonete</option>
                                <option value="Kit de papel higiênico">Papel Higiênico</option>
                                <option value="Kit de absorvente">Absorvente</option>
                                <option value="Escova de dentes">Escova de Dente</option>
                              </select>
                            ) : (
                              <input
                                type="text"
                                required
                                placeholder="Nome do Insumo (ex: Ração)"
                                value={item.itemName}
                                onChange={(e) => updatePurchaseItem(idx, 'itemName', e.target.value)}
                                className="w-full bg-white border border-neutral-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                              />
                            )}
                          </div>

                          <div className="grid grid-cols-3 gap-1.5">
                            <select
                              value={item.category}
                              onChange={(e) => updatePurchaseItem(idx, 'category', e.target.value)}
                              className="col-span-1.5 bg-white border border-neutral-200 rounded-lg px-1 py-1.5 text-[10px] focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                            >
                              <option value="Food">Alimentos</option>
                              <option value="Clothes">Roupas</option>
                              <option value="Hygiene">Higiene</option>
                              <option value="PaperStationery">Papelaria</option>
                              <option value="DogFood">Ração</option>
                              <option value="KitBags">Sacos Kits</option>
                            </select>

                            <input
                              type="number"
                              required
                              min="0.01"
                              step="any"
                              placeholder="Qtd"
                              value={item.quantity || ''}
                              onChange={(e) => updatePurchaseItem(idx, 'quantity', parseFloat(e.target.value) || 0)}
                              className="bg-white border border-neutral-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/50 text-center"
                            />

                            <input
                              type="text"
                              required
                              readOnly
                              placeholder="Un"
                              value={item.unit}
                              className="bg-neutral-100 border border-neutral-200 rounded-lg px-2 py-1.5 text-xs text-neutral-500 text-center select-none cursor-not-allowed"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={createTxMutation.isPending}
              className={`w-full py-2.5 rounded-xl text-white text-xs font-bold shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                txType === 'Inflow' 
                  ? 'bg-emerald-600 hover:bg-emerald-700 hover:shadow-emerald-600/10' 
                  : 'bg-rose-600 hover:bg-rose-700 hover:shadow-rose-600/10'
              }`}
            >
              {createTxMutation.isPending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Registrando...
                </>
              ) : (
                'Registrar Movimentação'
              )}
            </button>
          </form>
        </div>

        {/* Histórico / Listagem de Transações */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl shadow-sm border border-neutral-200/80">
          {/* Header & Filtros */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
              <h3 className="text-base font-bold text-neutral-900">Histórico de Transações</h3>
              <p className="text-[11px] text-neutral-400 mt-0.5">Visualização e filtros do fluxo financeiro do projeto</p>
            </div>
            
            <div className="flex flex-wrap gap-2 items-center w-full sm:w-auto">
              <select
                value={filterType}
                onChange={(e) => { setFilterType(e.target.value); setCurrentPage(1); }}
                className="bg-neutral-50 border border-neutral-200 rounded-lg px-2 py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
              >
                <option value="Todos">Todos os Fluxos</option>
                <option value="Inflow">Entradas (Inflow)</option>
                <option value="Outflow">Saídas (Outflow)</option>
              </select>

              <div className="flex items-center gap-1">
                <input
                  type="date"
                  value={filterFromDate}
                  onChange={(e) => { setFilterFromDate(e.target.value); setCurrentPage(1); }}
                  className="bg-neutral-50 border border-neutral-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                  title="Data de início"
                />
                <span className="text-neutral-400 text-xs">-</span>
                <input
                  type="date"
                  value={filterToDate}
                  onChange={(e) => { setFilterToDate(e.target.value); setCurrentPage(1); }}
                  className="bg-neutral-50 border border-neutral-200 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
                  title="Data de término"
                />
              </div>
            </div>
          </div>

          {/* Listagem */}
          {loadingTransactions ? (
            <div className="py-20 flex flex-col justify-center items-center gap-3 text-xs text-neutral-400 font-semibold">
              <Loader2 className="h-6 w-6 animate-spin text-emerald-700" />
              Carregando movimentações...
            </div>
          ) : transactions.length === 0 ? (
            <div className="py-16 text-center border-2 border-dashed border-neutral-200 rounded-2xl flex flex-col items-center justify-center">
              <FileText className="h-10 w-10 text-neutral-300 stroke-[1.5] mb-2" />
              <h4 className="text-xs font-bold text-neutral-400">Nenhuma movimentação registrada</h4>
              <p className="text-[10px] text-neutral-400 mt-0.5">Ajuste os filtros ou crie um novo lançamento.</p>
            </div>
          ) : (
            <>
              <div className="space-y-3.5 max-h-[500px] overflow-y-auto pr-1">
              {transactions.map((tx) => {
                const isExpanded = expandedTxId === tx.id
                const date = new Date(tx.createdAt).toLocaleDateString('pt-BR')
                
                return (
                  <div 
                    key={tx.id} 
                    className="p-4 bg-white rounded-xl border border-neutral-200 hover:border-neutral-300 transition-all shadow-xs space-y-3"
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex items-start space-x-3">
                        <div className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                          tx.type === 'Inflow' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                        }`}>
                          {tx.type === 'Inflow' ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}
                        </div>
                        <div>
                          <div className="font-bold text-neutral-800 text-xs">
                            {tx.type === 'Inflow' 
                              ? `Doação recebida de ${tx.donorName}` 
                              : tx.origin === 'Market' 
                                ? 'Compra de Insumos (Mercado)' 
                                : tx.description}
                          </div>
                          
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] text-neutral-400 mt-1">
                            <span className="flex items-center gap-1 font-medium">
                              <Calendar className="h-3 w-3" /> {date}
                            </span>
                            <span>•</span>
                            <span>Por: <span className="font-medium text-neutral-500">{tx.createdByName}</span></span>
                            {tx.type === 'Outflow' && tx.origin === 'Market' && (
                              <>
                                <span>•</span>
                                <button
                                  onClick={() => toggleExpandTx(tx.id)}
                                  className="text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-0.5 cursor-pointer"
                                >
                                  {tx.items.length} {tx.items.length === 1 ? 'item' : 'itens'} 
                                  {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className={`text-sm font-extrabold shrink-0 whitespace-nowrap ${
                        tx.type === 'Inflow' ? 'text-emerald-600' : 'text-rose-600'
                      }`}>
                        {tx.type === 'Inflow' ? '+' : '-'} R$ {tx.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </div>
                    </div>

                    {/* Área Expandida de Itens Comprados (Se Mercado) */}
                    {isExpanded && tx.items && (
                      <div className="bg-neutral-50/70 border border-neutral-100 rounded-lg p-3 text-[11px] animate-slideDown">
                        <div className="font-bold text-neutral-500 mb-2 flex items-center gap-1">
                          <ShoppingCart className="h-3.5 w-3.5 text-emerald-800" /> Lista de Insumos Comprados
                        </div>
                        <div className="divide-y divide-neutral-200/50">
                          {tx.items.map((item) => (
                            <div key={item.id} className="py-2 flex justify-between items-center text-xs">
                              <div className="flex items-center gap-2">
                                <Package className="h-3.5 w-3.5 text-neutral-400" />
                                <span className="font-semibold text-neutral-700">{item.itemName}</span>
                                <span className="px-1.5 py-0.5 rounded-md bg-neutral-200/50 text-neutral-500 text-[9px] font-bold uppercase">
                                  {categoryTranslations[item.category] || item.category}
                                </span>
                              </div>
                              <span className="font-extrabold text-neutral-600">
                                {item.quantity} {item.unit}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
              </div>

              {/* Controles de Paginação */}
              {totalPages > 1 && (
                <div className="p-4 border-t border-neutral-100 bg-neutral-50/30 flex items-center justify-between gap-4 text-xs font-semibold text-neutral-500 mt-4">
                  <span>
                    Página <span className="text-neutral-800 font-bold">{currentPage}</span> de <span className="text-neutral-800 font-bold">{totalPages}</span> <span className="text-neutral-400 font-normal">({totalCount} {totalCount === 1 ? 'transação' : 'transações'})</span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="px-3 py-1.5 bg-white border border-neutral-200 rounded-lg hover:bg-neutral-50 hover:text-neutral-900 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer flex items-center gap-1"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" /> Anterior
                    </button>
                    <button
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="px-3 py-1.5 bg-white border border-neutral-200 rounded-lg hover:bg-neutral-50 hover:text-neutral-900 active:scale-[0.98] transition-all disabled:opacity-50 disabled:pointer-events-none cursor-pointer flex items-center gap-1"
                    >
                      Próxima <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
