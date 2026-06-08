import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import {
  Plus,
  Trash2,
  Check,
  X,
  Loader2,
  Shirt,
  Apple,
  HeartHandshake,
  Coins,
  Package,
  User,
  Clock,
  AlertCircle,
  Droplet,
  Sparkles,
  BookOpen,
  Heart,
  ChevronLeft,
  ChevronRight,
  Edit2
} from 'lucide-react'
import {
  useDonations,
  useCreateDonation,
  useUpdateDonationStatus,
  useDeleteDonation
} from '../hooks/useDonations'
import { useInventory, useUpdateInventoryItem } from '../hooks/useInventory'
import { useAuthStore } from '../store/authStore'

// Mapeamentos para exibição amigável
const categoryTranslations: Record<string, string> = {
  Clothes: 'Roupas',
  Food: 'Alimentos',
  HygieneKits: 'Kits de Higiene (Legado)',
  Money: 'Dinheiro (Legado)',
  Toothpaste: 'Pasta de Dente',
  Toothbrush: 'Escova de Dentes',
  Soap: 'Sabonete',
  Pads: 'Absorvente',
  ToiletPaper: 'Papel Higiênico',
  DogFood: 'Ração de Cachorro',
  PaperStationery: 'Papelaria',
  KitBags: 'Saco para Kit',
  Water: 'Água',
}

const inventoryCategoryTranslations: Record<string, string> = {
  Food: 'Alimentos',
  Clothes: 'Roupas',
  Hygiene: 'Higiene',
  PaperStationery: 'Papelaria',
  DogFood: 'Ração',
  KitBags: 'Sacos de Kit',
  AssembledKits: 'Kits Completos',
}

const statusTranslations: Record<string, string> = {
  Received: 'Recebido',
  Triaged: 'Triado',
  Distributed: 'Distribuído',
  Cancelled: 'Cancelado',
}

// Zod schema para validação estrita
const donationFormSchema = z.object({
  donorName: z.string()
    .min(1, 'O nome do doador é obrigatório.')
    .max(150, 'O nome do doador deve ter no máximo 150 caracteres.'),
  category: z.enum([
    'Clothes', 'Food', 'HygieneKits', 'Money',
    'Toothpaste', 'Toothbrush', 'Soap', 'Pads',
    'ToiletPaper', 'DogFood', 'PaperStationery', 'KitBags', 'Water'
  ]),
  quantity: z.number()
    .min(0.01, 'A quantidade deve ser maior que zero.'),
  unit: z.string()
    .min(1, 'A unidade de medida é obrigatória.')
    .max(20, 'A unidade deve ter no máximo 20 caracteres.'),
  monetaryValue: z.number()
    .optional(),
  notes: z.string()
    .max(500, 'As observações devem ter no máximo 500 caracteres.')
    .optional(),
  isTriaged: z.boolean().optional(),
  clothesType: z.string().optional(),
})

type DonationFormValues = z.infer<typeof donationFormSchema>

export function DonationsTab() {
  const { user } = useAuthStore()
  const isLeaderOrAdmin = user?.role === 'Leader' || user?.role === 'SuperAdmin'

  // Estados locais para filtros e paginação
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos')
  const [selectedInventoryCategory, setSelectedInventoryCategory] = useState<string>('Todos')
  const [activeView, setActiveView] = useState<'donations' | 'inventory'>('donations')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [editingItemId, setEditingItemId] = useState<string | null>(null)
  const [editingQuantity, setEditingQuantity] = useState<string>('')
  const updateInventoryItemMutation = useUpdateInventoryItem()

  const handleSaveQuantity = (id: string) => {
    const qty = parseFloat(editingQuantity)
    if (isNaN(qty) || qty < 0) {
      setErrorMessage('A quantidade deve ser um número positivo ou zero.')
      return
    }

    updateInventoryItemMutation.mutate({ id, quantity: qty }, {
      onSuccess: () => {
        setSuccessMessage('Quantidade do estoque atualizada com sucesso!')
        setEditingItemId(null)
        setTimeout(() => setSuccessMessage(null), 3000)
      },
      onError: (err) => {
        setErrorMessage(err.message || 'Erro ao atualizar a quantidade no estoque.')
      }
    })
  }

  // Consulta e mutations da API
  const { data: donationsResult, isLoading: loadingDonations, isError, error } = useDonations({
    category: selectedCategory,
    status: 'Distributed',
    pageNumber: currentPage,
    pageSize: 3,
  })

  const donations = donationsResult?.items ?? []
  const totalCount = donationsResult?.totalCount ?? 0
  const totalPages = donationsResult?.totalPages ?? 1

  const { data: inventoryItems = [], isLoading: loadingInventory } = useInventory({
    category: selectedInventoryCategory
  })

  const isLoading = activeView === 'donations' ? loadingDonations : loadingInventory

  const createDonationMutation = useCreateDonation()
  const updateStatusMutation = useUpdateDonationStatus()
  const deleteDonationMutation = useDeleteDonation()

  // React Hook Form
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors }
  } = useForm<DonationFormValues>({
    resolver: zodResolver(donationFormSchema),
    defaultValues: {
      donorName: '',
      category: 'Food',
      quantity: 1,
      unit: 'kg',
      monetaryValue: undefined,
      notes: '',
      isTriaged: false,
      clothesType: 'Masculino',
    }
  })

  const watchedCategory = watch('category')

  // Ao mudar a categoria, ajusta automaticamente a unidade de medida padrão
  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value as any
    setValue('category', val)
    if (val === 'Money') {
      setValue('unit', 'unidades')
      setValue('quantity', 1)
    } else if (val === 'Food' || val === 'DogFood') {
      setValue('unit', 'kg')
    } else if (val === 'Clothes') {
      setValue('unit', 'sacos')
    } else {
      setValue('unit', 'unidades')
    }
  }

  // Submissão do formulário
  const onSubmit = (values: DonationFormValues) => {
    setErrorMessage(null)
    setSuccessMessage(null)

    // Validação condicional para Dinheiro
    if (values.category === 'Money' && (!values.monetaryValue || values.monetaryValue <= 0)) {
      setErrorMessage('Para doações em dinheiro, o valor monetário deve ser maior que zero.')
      return
    }

    createDonationMutation.mutate({
      donorName: values.donorName,
      category: values.category,
      quantity: values.quantity,
      unit: values.unit,
      monetaryValue: values.category === 'Money' ? values.monetaryValue : null,
      notes: values.notes || '',
      isTriaged: values.category === 'Clothes' ? !!values.isTriaged : false,
      clothesType: values.category === 'Clothes' && values.isTriaged ? values.clothesType : null,
    }, {
      onSuccess: () => {
        setSuccessMessage('Doação cadastrada com sucesso!')
        reset({
          donorName: '',
          category: 'Food',
          quantity: 1,
          unit: 'kg',
          monetaryValue: undefined,
          notes: '',
          isTriaged: false,
          clothesType: 'Masculino',
        })
        setTimeout(() => setSuccessMessage(null), 3000)
      },
      onError: (err) => {
        setErrorMessage(err.message || 'Erro ao registrar doação. Verifique os dados.')
      }
    })
  }

  // Transições de status
  const handleUpdateStatus = (id: string, status: 'Received' | 'Triaged' | 'Distributed' | 'Cancelled') => {
    setErrorMessage(null)
    updateStatusMutation.mutate({ id, status }, {
      onError: (err) => {
        setErrorMessage(err.message || 'Erro ao atualizar o status.')
      }
    })
  }

  // Exclusão
  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este registro permanentemente?')) {
      setErrorMessage(null)
      deleteDonationMutation.mutate(id, {
        onError: (err) => {
          setErrorMessage(err.message || 'Erro ao excluir o registro.')
        }
      })
    }
  }

  // Retorna o ícone correto por categoria de doação
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Clothes': return <Shirt className="h-4 w-4" />
      case 'Food': return <Apple className="h-4 w-4" />
      case 'HygieneKits': return <HeartHandshake className="h-4 w-4" />
      case 'Money': return <Coins className="h-4 w-4" />
      case 'Toothpaste':
      case 'Toothbrush':
      case 'Soap':
      case 'Pads':
      case 'ToiletPaper':
        return <Sparkles className="h-4 w-4" />
      case 'DogFood': return <Heart className="h-4 w-4" />
      case 'PaperStationery': return <BookOpen className="h-4 w-4" />
      case 'KitBags': return <Package className="h-4 w-4" />
      case 'Water': return <Droplet className="h-4 w-4" />
      default: return <Package className="h-4 w-4" />
    }
  }

  // Retorna o ícone correto por categoria do inventário
  const getInventoryCategoryIcon = (category: string) => {
    switch (category) {
      case 'Food': return <Apple className="h-4 w-4" />
      case 'Clothes': return <Shirt className="h-4 w-4" />
      case 'Hygiene': return <Sparkles className="h-4 w-4" />
      case 'PaperStationery': return <BookOpen className="h-4 w-4" />
      case 'DogFood': return <Heart className="h-4 w-4" />
      case 'KitBags': return <Package className="h-4 w-4" />
      case 'AssembledKits': return <Package className="h-4 w-4" />
      default: return <Package className="h-4 w-4" />
    }
  }



  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Cards Indicadores Locais */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { label: 'Total Distribuído (Histórico)', value: totalCount, bg: 'bg-blue-50 text-blue-800 border border-blue-200/50' },
          { label: 'Total de Itens no Estoque', value: inventoryItems.reduce((sum, item) => sum + item.quantity, 0), bg: 'bg-emerald-50 text-emerald-800 border border-emerald-200/50' },
        ].map((c, idx) => (
          <div key={idx} className={`p-4 rounded-2xl shadow-xs flex flex-col justify-between ${c.bg}`}>
            <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">{c.label}</span>
            <span className="text-xl font-extrabold mt-1">{isLoading ? '...' : c.value}</span>
          </div>
        ))}
      </div>

      {errorMessage && (
        <div className="bg-red-50 border border-red-200 text-red-800 text-xs rounded-xl p-4 flex items-center gap-2.5">
          <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl p-4 flex items-center gap-2.5">
          <Check className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{successMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cadastro de Doação */}
        <div className="lg:col-span-1 bg-white p-6 rounded-2xl shadow-sm border border-neutral-200/80 h-fit">
          <div className="mb-4">
            <h3 className="text-base font-bold text-neutral-900">Cadastrar Doação</h3>
            <p className="text-[11px] text-neutral-400 mt-0.5">Insira doações recebidas no fluxo físico ou monetário</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Doador</label>
              <input
                type="text"
                {...register('donorName')}
                placeholder="Ex: Maria Souza"
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:bg-white transition-all"
              />
              {errors.donorName && <p className="text-[10px] text-red-600 font-semibold mt-1">{errors.donorName.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Categoria</label>
                <select
                  value={watchedCategory}
                  onChange={handleCategoryChange}
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:bg-white transition-all"
                >
                  <option value="Food">Alimentos</option>
                  <option value="Clothes">Roupas</option>
                  <option value="Toothpaste">Pasta de Dente</option>
                  <option value="Toothbrush">Escova de Dentes</option>
                  <option value="Soap">Sabonete</option>
                  <option value="Pads">Absorvente</option>
                  <option value="ToiletPaper">Papel Higiênico</option>
                  <option value="DogFood">Ração de Cachorro</option>
                  <option value="PaperStationery">Papelaria</option>
                  <option value="KitBags">Saco para Kit</option>
                  <option value="Water">Água</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Quantidade</label>
                <input
                  type="number"
                  step="any"
                  {...register('quantity', { valueAsNumber: true })}
                  placeholder="Ex: 5"
                  className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:bg-white transition-all"
                />
                {errors.quantity && <p className="text-[10px] text-red-600 font-semibold mt-1">{errors.quantity.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Unidade</label>
                <input
                  type="text"
                  readOnly
                  {...register('unit')}
                  placeholder="Unidade"
                  className="w-full bg-neutral-100 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs text-neutral-500 select-none cursor-not-allowed"
                />
                {errors.unit && <p className="text-[10px] text-red-600 font-semibold mt-1">{errors.unit.message}</p>}
              </div>

              {/* Renderização Condicional com animação simulada */}
              {watchedCategory === 'Money' && (
                <div className="animate-fadeIn">
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Valor Monetário (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('monetaryValue', { valueAsNumber: true })}
                    placeholder="Ex: 150.00"
                    className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:bg-white transition-all"
                  />
                  {errors.monetaryValue && <p className="text-[10px] text-red-600 font-semibold mt-1">{errors.monetaryValue.message}</p>}
                </div>
              )}
            </div>

            {/* Se for Roupas (Clothes), exibir checkbox de triagem e tipo de roupa */}
            {watchedCategory === 'Clothes' && (
              <div className="p-3.5 bg-neutral-50 rounded-xl border border-neutral-200 space-y-3 animate-fadeIn">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isTriaged"
                    {...register('isTriaged')}
                    className="h-4 w-4 rounded border-neutral-355 text-emerald-600 focus:ring-emerald-500/50"
                  />
                  <label htmlFor="isTriaged" className="text-xs font-bold text-neutral-700 cursor-pointer">
                    Doação já está triada?
                  </label>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">
                    Tipo de Roupa
                  </label>
                  <select
                    disabled={!watch('isTriaged')}
                    {...register('clothesType')}
                    className="w-full bg-white border border-neutral-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <option value="Masculino">Masculino</option>
                    <option value="Feminino">Feminino</option>
                    <option value="Infantil Masculino">Infantil Masculino</option>
                    <option value="Infantil Feminino">Infantil Feminino</option>
                  </select>
                </div>
              </div>
            )}

            <div>
              <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Observações / Notas</label>
              <textarea
                {...register('notes')}
                placeholder="Ex: Alimentos não-perecíveis, casacos de inverno, doação pix, etc."
                rows={3}
                className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:bg-white transition-all resize-none"
              />
              {errors.notes && <p className="text-[10px] text-red-600 font-semibold mt-1">{errors.notes.message}</p>}
            </div>

            <button
              type="submit"
              disabled={createDonationMutation.isPending}
              className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold shadow hover:shadow-emerald-700/10 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {createDonationMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              Inserir no Estoque
            </button>
          </form>
        </div>

        {/* Listagem e Filtros */}
        <div className="lg:col-span-2 space-y-6">
          {/* Alternador de Visualização */}
          <div className="flex bg-neutral-200/60 p-1 rounded-xl">
            <button
              onClick={() => setActiveView('inventory')}
              className={`flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all cursor-pointer ${activeView === 'inventory' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'
                }`}
            >
              Estoque Atual (Inventário)
            </button>
            <button
              onClick={() => setActiveView('donations')}
              className={`flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all cursor-pointer ${activeView === 'donations' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-500 hover:text-neutral-900'
                }`}
            >
              Histórico de Doações
            </button>
          </div>

          {/* Barra de Filtros */}
          {activeView === 'donations' ? (
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-neutral-200/80 space-y-4 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <h4 className="text-xs font-extrabold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                  Filtros de Doações
                </h4>
                <button
                  onClick={() => { setSelectedCategory('Todos'); setCurrentPage(1); }}
                  className="text-[10px] font-bold text-emerald-700 hover:text-emerald-800 self-start sm:self-auto cursor-pointer"
                >
                  Limpar Filtros
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {/* Filtro de Categoria */}
                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1.5">Categoria</label>
                  <div className="flex flex-wrap gap-1.5">
                    {['Todos', 'Food', 'Clothes', 'Toothpaste', 'Toothbrush', 'Soap', 'Pads', 'ToiletPaper', 'DogFood', 'PaperStationery', 'KitBags', 'Water'].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => { setSelectedCategory(cat); setCurrentPage(1); }}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${selectedCategory === cat
                            ? 'bg-neutral-900 text-white shadow-xs'
                            : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
                          }`}
                      >
                        {cat === 'Todos' ? 'Todos' : categoryTranslations[cat] || cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-neutral-200/80 space-y-4 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <h4 className="text-xs font-extrabold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                  Filtros do Inventário
                </h4>
                <button
                  onClick={() => setSelectedInventoryCategory('Todos')}
                  className="text-[10px] font-bold text-emerald-700 hover:text-emerald-800 self-start sm:self-auto cursor-pointer"
                >
                  Limpar Filtros
                </button>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1.5">Categoria do Estoque</label>
                <div className="flex flex-wrap gap-1.5">
                  {['Todos', 'Food', 'Clothes', 'Hygiene', 'PaperStationery', 'DogFood', 'KitBags', 'AssembledKits'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedInventoryCategory(cat)}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer ${selectedInventoryCategory === cat
                          ? 'bg-neutral-900 text-white shadow-xs'
                          : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900'
                        }`}
                    >
                      {cat === 'Todos' ? 'Todos' : inventoryCategoryTranslations[cat] || cat}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Lista de Inventário ou Doações */}
          {activeView === 'donations' ? (
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/80 overflow-hidden animate-fadeIn">
              <div className="p-6 border-b border-neutral-100 flex justify-between items-center bg-neutral-50/50">
                <h3 className="text-base font-bold text-neutral-900">Histórico de Doações Recebidas</h3>
                <span className="text-xs text-neutral-400 font-semibold bg-neutral-100 px-2.5 py-1 rounded-full">
                  {loadingDonations ? '...' : `${totalCount} encontradas`}
                </span>
              </div>

              <div className="divide-y divide-neutral-100 max-h-[550px] overflow-y-auto">
                {loadingDonations ? (
                  // Skeletons de carregamento
                  Array.from({ length: 3 }).map((_, idx) => (
                    <div key={idx} className="p-5 animate-pulse flex items-center justify-between">
                      <div className="space-y-2.5 w-2/3">
                        <div className="h-4 bg-neutral-200 rounded-sm w-1/3"></div>
                        <div className="h-3 bg-neutral-200 rounded-sm w-2/3"></div>
                      </div>
                      <div className="h-6 bg-neutral-200 rounded-full w-20"></div>
                    </div>
                  ))
                ) : isError ? (
                  <div className="p-8 text-center text-neutral-500 text-xs">
                    <AlertCircle className="h-8 w-8 text-red-400 mx-auto mb-2" />
                    <p className="font-semibold text-neutral-700">Falha ao carregar doações</p>
                    <p className="text-neutral-400 mt-1">{error?.message}</p>
                  </div>
                ) : donations.length === 0 ? (
                  <div className="p-12 text-center text-neutral-400 text-xs space-y-2">
                    <Package className="h-10 w-10 text-neutral-300 mx-auto" />
                    <p className="font-semibold text-neutral-500">Nenhuma doação encontrada</p>
                    <p className="text-[11px] text-neutral-400">Tente ajustar seus filtros de busca ou crie uma nova doação.</p>
                  </div>
                ) : (
                  donations.map((item) => (
                    <div key={item.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-neutral-50/40 transition-colors">
                      {/* Informações da Doação */}
                      <div className="space-y-1.5 max-w-lg">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 rounded-lg bg-neutral-100 text-neutral-600 shrink-0">
                            {getCategoryIcon(item.category)}
                          </div>
                          <h4 className="font-bold text-neutral-900 text-sm">{item.donorName}</h4>
                        </div>

                        <div className="text-[11px] text-neutral-500 flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="font-semibold text-neutral-700">
                            {categoryTranslations[item.category] || item.category}
                          </span>
                          <span>•</span>
                          <span>Qtd: <span className="font-semibold text-neutral-700">{item.quantity} {item.unit}</span></span>

                          {item.category === 'Money' && item.monetaryValue && (
                            <>
                              <span>•</span>
                              <span className="font-semibold text-emerald-700">R$ {item.monetaryValue.toFixed(2)}</span>
                            </>
                          )}
                          <span>•</span>
                          <span className="inline-flex items-center gap-0.5 text-neutral-400">
                            <Clock className="h-3 w-3" />
                            {new Date(item.createdAt).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>

                        {item.notes && (
                          <p className="text-[10px] bg-neutral-50 border border-neutral-100 text-neutral-500 rounded-lg p-2 max-w-md italic mt-1.5">
                            "{item.notes}"
                          </p>
                        )}

                        <div className="text-[9px] text-neutral-400 flex flex-wrap gap-2 pt-1 font-medium">
                          <span className="flex items-center gap-0.5">
                            <User className="h-2.5 w-2.5" />
                            Registrado por: {item.registeredByName}
                          </span>
                          {item.status === 'Triaged' && item.triagedByName && (
                            <span className="text-emerald-700 font-semibold flex items-center gap-0.5">
                              • Triado por: {item.triagedByName}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Badge de Status e Ações */}
                      <div className="flex items-center justify-between md:justify-end gap-3 border-t md:border-t-0 pt-3 md:pt-0 border-neutral-100">
                        {/* Badge de Status */}
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${item.status === 'Received' ? 'bg-amber-50 text-amber-700 border border-amber-200/50' :
                            item.status === 'Triaged' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/50' :
                              item.status === 'Distributed' ? 'bg-blue-50 text-blue-700 border border-blue-200/50' :
                                'bg-red-50 text-red-700 border border-red-200/50 border-dashed'
                          }`}>
                          {statusTranslations[item.status] || item.status}
                        </span>

                        {/* Botões de Ação Rápida */}
                        <div className="flex items-center gap-1">
                          {item.status === 'Received' && (
                            <>
                              <button
                                onClick={() => handleUpdateStatus(item.id, 'Triaged')}
                                title="Marcar como Triado"
                                disabled={updateStatusMutation.isPending}
                                className="p-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white rounded-lg border border-emerald-200/50 transition-all cursor-pointer disabled:opacity-50"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(item.id, 'Cancelled')}
                                title="Cancelar Doação"
                                disabled={updateStatusMutation.isPending}
                                className="p-1.5 bg-red-50 text-red-700 hover:bg-red-600 hover:text-white rounded-lg border border-red-200/50 transition-all cursor-pointer disabled:opacity-50"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}

                          {item.status === 'Triaged' && (
                            <>
                              <button
                                onClick={() => handleUpdateStatus(item.id, 'Distributed')}
                                title="Marcar como Distribuído"
                                disabled={updateStatusMutation.isPending}
                                className="p-1.5 bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white rounded-lg border border-blue-200/50 transition-all cursor-pointer disabled:opacity-50"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(item.id, 'Cancelled')}
                                title="Cancelar Doação"
                                disabled={updateStatusMutation.isPending}
                                className="p-1.5 bg-red-50 text-red-700 hover:bg-red-600 hover:text-white rounded-lg border border-red-200/50 transition-all cursor-pointer disabled:opacity-50"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}

                          {/* Exclusão somente para Líder / SuperAdmin */}
                          {isLeaderOrAdmin && (
                            <button
                              onClick={() => handleDelete(item.id)}
                              title="Excluir Registro"
                              disabled={deleteDonationMutation.isPending}
                              className="p-1.5 bg-neutral-50 text-neutral-500 hover:bg-neutral-900 hover:text-white rounded-lg border border-neutral-200 transition-all cursor-pointer disabled:opacity-50"
                            >
                              {deleteDonationMutation.isPending ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="h-3.5 w-3.5" />
                              )}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Controles de Paginação */}
              {!loadingDonations && !isError && totalPages > 1 && (
                <div className="p-4 border-t border-neutral-100 bg-neutral-50/30 flex items-center justify-between gap-4 text-xs font-semibold text-neutral-500">
                  <span>
                    Página <span className="text-neutral-800 font-bold">{currentPage}</span> de <span className="text-neutral-800 font-bold">{totalPages}</span> <span className="text-neutral-400 font-normal">({totalCount} {totalCount === 1 ? 'doação' : 'doações'})</span>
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
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-neutral-200/80 overflow-hidden animate-fadeIn">
              <div className="p-6 border-b border-neutral-100 flex justify-between items-center bg-neutral-50/50">
                <h3 className="text-base font-bold text-neutral-900">Estoque Atualizado</h3>
                <span className="text-xs text-neutral-400 font-semibold bg-neutral-100 px-2.5 py-1 rounded-full">
                  {loadingInventory ? '...' : `${inventoryItems.length} tipos de itens`}
                </span>
              </div>

              <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[550px] overflow-y-auto">
                {loadingInventory ? (
                  // Skeletons de carregamento para inventário
                  Array.from({ length: 4 }).map((_, idx) => (
                    <div key={idx} className="p-4 border border-neutral-150 rounded-2xl animate-pulse flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="h-9 w-9 bg-neutral-200 rounded-xl"></div>
                        <div className="space-y-1.5">
                          <div className="h-3.5 bg-neutral-200 rounded-sm w-20"></div>
                          <div className="h-2.5 bg-neutral-200 rounded-sm w-12"></div>
                        </div>
                      </div>
                      <div className="h-5 bg-neutral-200 rounded-md w-12"></div>
                    </div>
                  ))
                ) : inventoryItems.length === 0 ? (
                  <div className="col-span-2 p-12 text-center text-neutral-400 text-xs space-y-2">
                    <Package className="h-10 w-10 text-neutral-300 mx-auto" />
                    <p className="font-semibold text-neutral-500">Nenhum insumo em estoque</p>
                    <p className="text-[11px] text-neutral-400">Marque doações como triadas ou compre insumos no caixa para popular o estoque.</p>
                  </div>
                ) : (
                  inventoryItems.map((item) => {
                    const isLowStock = item.quantity < 5

                    return (
                      <div
                        key={item.id}
                        className="p-4 bg-white rounded-2xl border border-neutral-200 hover:border-neutral-300 hover:shadow-xs transition-all flex justify-between items-center"
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`p-2.5 rounded-xl text-neutral-700 ${isLowStock ? 'bg-amber-50 text-amber-700 border border-amber-200/20' : 'bg-neutral-50'
                            }`}>
                            {getInventoryCategoryIcon(item.category)}
                          </div>

                          <div>
                            <h4 className="font-bold text-neutral-800 text-xs tracking-tight flex items-center gap-1.5">
                              {item.name}
                              {item.subCategory && (
                                <span className="text-[9px] bg-neutral-100 text-neutral-500 px-1 py-0.5 rounded font-bold uppercase">
                                  {item.subCategory}
                                </span>
                              )}
                            </h4>
                            <span className="text-[10px] text-neutral-400 font-semibold block mt-0.5">
                              {inventoryCategoryTranslations[item.category] || item.category}
                            </span>

                            {isLowStock && (
                              <span className="inline-flex items-center gap-0.5 text-[9px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded mt-1.5 border border-amber-200/50">
                                <AlertCircle className="h-2.5 w-2.5" /> Estoque Baixo
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="text-right flex items-center gap-3">
                          {editingItemId === item.id ? (
                            <div className="flex items-center gap-1.5 animate-fadeIn">
                              <input
                                type="number"
                                step="any"
                                value={editingQuantity}
                                onChange={(e) => setEditingQuantity(e.target.value)}
                                className="w-16 bg-neutral-50 border border-neutral-300 rounded-lg px-2 py-1 text-xs font-bold text-center focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() => handleSaveQuantity(item.id)}
                                disabled={updateInventoryItemMutation.isPending}
                                className="p-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white rounded border border-emerald-200 transition-all cursor-pointer"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingItemId(null)}
                                className="p-1 bg-red-50 text-red-700 hover:bg-red-600 hover:text-white rounded border border-red-200 transition-all cursor-pointer"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ) : (
                            <div>
                              <div className={`text-sm font-black ${isLowStock ? 'text-amber-800' : 'text-neutral-900'}`}>
                                {item.quantity.toLocaleString('pt-BR')}
                              </div>
                              <div className="text-[10px] text-neutral-400 font-semibold uppercase tracking-wider">
                                {item.unit}
                              </div>
                            </div>
                          )}

                          {item.category === 'PaperStationery' && editingItemId !== item.id && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingItemId(item.id)
                                setEditingQuantity(item.quantity.toString())
                              }}
                              className="p-1.5 hover:bg-neutral-100 rounded-lg text-neutral-400 hover:text-neutral-700 cursor-pointer"
                              title="Editar Quantidade"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
