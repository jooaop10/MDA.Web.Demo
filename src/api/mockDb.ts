import { useAuthStore } from '../store/authStore'

// Interfaces locais de DTOs e Requests equivalentes ao backend

export interface UserDto {
  id: string
  name: string
  email: string
  role: 'SuperAdmin' | 'Leader' | 'Organizer'
  isActive: boolean
}

export interface DonationDto {
  id: string
  donorName: string
  category: 'Clothes' | 'Food' | 'HygieneKits' | 'Money' | 'Toothpaste' | 'Toothbrush' | 'Soap' | 'Pads' | 'ToiletPaper' | 'DogFood' | 'PaperStationery' | 'KitBags' | 'Water'
  quantity: number
  unit: string
  monetaryValue?: number | null
  status: 'Received' | 'Triaged' | 'Distributed' | 'Cancelled'
  registeredById: string
  registeredByName: string
  triagedById?: string | null
  triagedByName?: string | null
  notes: string
  createdAt: string
  updatedAt: string
}

export interface InventoryItemDto {
  id: string
  name: string
  category: 'Food' | 'Clothes' | 'Hygiene' | 'PaperStationery' | 'DogFood' | 'KitBags' | 'AssembledKits'
  quantity: number
  unit: string
  subCategory?: string | null
  updatedAt: string
}

export interface PurchaseItemDto {
  id: string
  itemName: string
  category: string
  quantity: number
  unit: string
}

export interface FinancialTransactionDto {
  id: string
  type: 'Inflow' | 'Outflow'
  donorName?: string | null
  amount: number
  origin?: 'Market' | 'Other' | null
  description?: string | null
  createdById: string
  createdByName: string
  createdAt: string
  items: PurchaseItemDto[]
}

export interface FinancialSummaryDto {
  totalInflows: number
  totalOutflows: number
  netBalance: number
}

export interface SocialActionDto {
  id: string
  title: string
  description: string
  scheduledDate: string
  status: 'Draft' | 'Confirmed' | 'Completed' | 'Cancelled'
  createdById: string
  createdByName: string
  createdAt: string
  updatedAt: string
}

export interface SocialActionExecutionHistoryDto {
  socialActionId: string
  isExecutionUnlocked: boolean
  unlockedAt?: string | null
  unlockedByName?: string | null
  financialCycleCost: number
  clothesBagsMasculinoDistributed: number
  clothesBagsFemininoDistributed: number
  clothesBagsInfantilMDistributed: number
  clothesBagsInfantilFDistributed: number
  clothesBagsFrioMasculinoDistributed: number
  clothesBagsFrioFemininoDistributed: number
  quentinhasDistributed: number
  cestasBasicasDistributed: number
  waterBottlesDistributed: number
  hygieneKitsDistributed: number
  absorbentKitsDistributed: number
  toiletPaperKitsDistributed: number
}

// Chaves do localStorage
const KEYS = {
  USERS: 'mda_mock_users',
  DONATIONS: 'mda_mock_donations',
  INVENTORY: 'mda_mock_inventory',
  TRANSACTIONS: 'mda_mock_transactions',
  SOCIAL_ACTIONS: 'mda_mock_social_actions',
  EXECUTIONS: 'mda_mock_executions',
}

// Helper para ler/gravar no localStorage
function getLocalItem<T>(key: string, defaultValue: T): T {
  const data = localStorage.getItem(key)
  if (!data) {
    localStorage.setItem(key, JSON.stringify(defaultValue))
    return defaultValue
  }
  try {
    return JSON.parse(data) as T
  } catch {
    return defaultValue
  }
}

function setLocalItem<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value))
}

// --- DADOS SEMENTES (SEED DATA) ---

const SEED_USERS = [
  { id: 'u1', name: 'Super Administrador', email: 'superadmin@maosdeajudar.org', role: 'SuperAdmin', isActive: true, passwordHash: 'SuperAdmin@2026' },
  { id: 'u2', name: 'Líder do Projeto', email: 'lider@maosdeajudar.org', role: 'Leader', isActive: true, passwordHash: 'Lider@2026' },
  { id: 'u3', name: 'Organizador Voluntário', email: 'organizador@maosdeajudar.org', role: 'Organizer', isActive: true, passwordHash: 'Voluntario@2026' },
]

// Sincroniza alterações do SEED no localStorage para refletir no navegador
const storedUsers = getLocalItem(KEYS.USERS, SEED_USERS)
let usersChanged = false
SEED_USERS.forEach((seedUser) => {
  const existingIdx = storedUsers.findIndex((u) => u.id === seedUser.id)
  if (existingIdx !== -1) {
    if (
      storedUsers[existingIdx].email !== seedUser.email ||
      storedUsers[existingIdx].passwordHash !== seedUser.passwordHash
    ) {
      storedUsers[existingIdx].email = seedUser.email
      storedUsers[existingIdx].passwordHash = seedUser.passwordHash
      usersChanged = true
    }
  } else {
    storedUsers.push(seedUser)
    usersChanged = true
  }
})
if (usersChanged) {
  setLocalItem(KEYS.USERS, storedUsers)
}

const SEED_INVENTORY: InventoryItemDto[] = [
  { id: 'i1', name: 'Saco de Roupas - Não Triado', category: 'Clothes', quantity: 120, unit: 'sacos', updatedAt: new Date().toISOString() },
  { id: 'i2', name: 'Arroz', category: 'Food', quantity: 80, unit: 'kg', updatedAt: new Date().toISOString() },
  { id: 'i3', name: 'Feijão', category: 'Food', quantity: 50, unit: 'kg', updatedAt: new Date().toISOString() },
  { id: 'i4', name: 'Macarrão', category: 'Food', quantity: 60, unit: 'kg', updatedAt: new Date().toISOString() },
  { id: 'i5', name: 'Açúcar', category: 'Food', quantity: 45, unit: 'kg', updatedAt: new Date().toISOString() },
  { id: 'i6', name: 'Farinha', category: 'Food', quantity: 40, unit: 'kg', updatedAt: new Date().toISOString() },
  { id: 'i7', name: 'Sal', category: 'Food', quantity: 25, unit: 'kg', updatedAt: new Date().toISOString() },
  { id: 'i8', name: 'Óleo', category: 'Food', quantity: 15, unit: 'unidades', updatedAt: new Date().toISOString() },
  { id: 'i9', name: 'Molho de tomate', category: 'Food', quantity: 30, unit: 'unidades', updatedAt: new Date().toISOString() },
  { id: 'i10', name: 'Frango', category: 'Food', quantity: 20, unit: 'kg', updatedAt: new Date().toISOString() },
  { id: 'i11', name: 'Garrafa de água', category: 'Food', quantity: 100, unit: 'unidades', updatedAt: new Date().toISOString() },
  { id: 'i12', name: 'Sabonete', category: 'Hygiene', quantity: 150, unit: 'unidades', updatedAt: new Date().toISOString() },
  { id: 'i13', name: 'Escova de dentes', category: 'Hygiene', quantity: 100, unit: 'unidades', updatedAt: new Date().toISOString() },
  { id: 'i14', name: 'Pasta de dente', category: 'Hygiene', quantity: 120, unit: 'unidades', updatedAt: new Date().toISOString() },
  { id: 'i15', name: 'Kit de absorvente', category: 'Hygiene', quantity: 80, unit: 'unidades', updatedAt: new Date().toISOString() },
  { id: 'i16', name: 'Kit de papel higiênico', category: 'Hygiene', quantity: 60, unit: 'unidades', updatedAt: new Date().toISOString() },
  { id: 'i17', name: 'Saco para Kit - Grande', category: 'KitBags', quantity: 200, unit: 'unidades', updatedAt: new Date().toISOString() },
  { id: 'i18', name: 'Saco para Kit - Pequeno', category: 'KitBags', quantity: 150, unit: 'unidades', updatedAt: new Date().toISOString() },
  { id: 'i19', name: 'Ração de Cachorro', category: 'DogFood', quantity: 35, unit: 'kg', updatedAt: new Date().toISOString() },
  { id: 'i20', name: 'Papelaria', category: 'PaperStationery', quantity: 40, unit: 'unidades', updatedAt: new Date().toISOString() },
  { id: 'i21', name: 'Cesta Básica', category: 'AssembledKits', quantity: 5, unit: 'cestas', updatedAt: new Date().toISOString() },
  { id: 'i22', name: 'Kit de Higiene', category: 'AssembledKits', quantity: 10, unit: 'kits', updatedAt: new Date().toISOString() },
  { id: 'i23', name: 'Quentinha', category: 'Food', quantity: 0, unit: 'unidades', updatedAt: new Date().toISOString() },
  { id: 'i24', name: 'Saco de Roupas - Masculino', category: 'Clothes', quantity: 10, unit: 'sacos', subCategory: 'Masculino', updatedAt: new Date().toISOString() },
  { id: 'i25', name: 'Saco de Roupas - Feminino', category: 'Clothes', quantity: 15, unit: 'sacos', subCategory: 'Feminino', updatedAt: new Date().toISOString() },
  { id: 'i26', name: 'Saco de Roupas - Infantil Masculino', category: 'Clothes', quantity: 8, unit: 'sacos', subCategory: 'Infantil Masculino', updatedAt: new Date().toISOString() },
  { id: 'i27', name: 'Saco de Roupas - Infantil Feminino', category: 'Clothes', quantity: 12, unit: 'sacos', subCategory: 'Infantil Feminino', updatedAt: new Date().toISOString() },
  { id: 'i28', name: 'Saco de Roupas - Roupa de Frio Masculino', category: 'Clothes', quantity: 5, unit: 'sacos', subCategory: 'Roupa de Frio Masculino', updatedAt: new Date().toISOString() },
  { id: 'i29', name: 'Saco de Roupas - Roupa de Frio Feminino', category: 'Clothes', quantity: 6, unit: 'sacos', subCategory: 'Roupa de Frio Feminino', updatedAt: new Date().toISOString() },
]

const SEED_DONATIONS: DonationDto[] = [
  {
    id: 'd1',
    donorName: 'Carlos Eduardo',
    category: 'Food',
    quantity: 50,
    unit: 'kg',
    status: 'Received',
    registeredById: 'u3',
    registeredByName: 'Organizador Voluntário',
    notes: 'Doação de arroz e feijão arrecadados na escola.',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
  {
    id: 'd2',
    donorName: 'Ana Maria Braga',
    category: 'Clothes',
    quantity: 15,
    unit: 'sacos',
    status: 'Triaged',
    registeredById: 'u3',
    registeredByName: 'Organizador Voluntário',
    triagedById: 'u2',
    triagedByName: 'Líder do Projeto',
    notes: 'Roupas infantis e de frio diversas.',
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 6).toISOString(),
  },
  {
    id: 'd3',
    donorName: 'José Roberto',
    category: 'Money',
    quantity: 1,
    unit: 'unidades',
    monetaryValue: 500,
    status: 'Distributed',
    registeredById: 'u2',
    registeredByName: 'Líder do Projeto',
    notes: 'Doação espontânea via Pix.',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 48).toISOString(),
  },
]

const SEED_TRANSACTIONS: FinancialTransactionDto[] = [
  {
    id: 't1',
    type: 'Inflow',
    donorName: 'Empresa Solidária Ltda',
    amount: 5000,
    description: 'Doação pix para compra de insumos do bimester',
    createdById: 'u1',
    createdByName: 'Super Administrador',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    items: [],
  },
  {
    id: 't2',
    type: 'Outflow',
    amount: 150,
    origin: 'Other',
    description: 'Combustível para transporte das doações',
    createdById: 'u1',
    createdByName: 'Super Administrador',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    items: [],
  },
]

const SEED_SOCIAL_ACTIONS: SocialActionDto[] = [
  {
    id: 'sa1',
    title: 'Ação Social de Inverno 2026',
    description: 'Distribuição de agasalhos, marmitas quentes e kits de higiene no Centro da Cidade.',
    scheduledDate: '2026-06-20',
    status: 'Confirmed',
    createdById: 'u2',
    createdByName: 'Líder do Projeto',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'sa2',
    title: 'Campanha de Volta às Aulas - Agosto',
    description: 'Arrecadação e distribuição de material escolar e cestas básicas.',
    scheduledDate: '2026-08-15',
    status: 'Draft',
    createdById: 'u2',
    createdByName: 'Líder do Projeto',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
]

const SEED_EXECUTIONS: SocialActionExecutionHistoryDto[] = [
  {
    socialActionId: 'sa1',
    isExecutionUnlocked: false,
    financialCycleCost: 0,
    clothesBagsMasculinoDistributed: 0,
    clothesBagsFemininoDistributed: 0,
    clothesBagsInfantilMDistributed: 0,
    clothesBagsInfantilFDistributed: 0,
    clothesBagsFrioMasculinoDistributed: 0,
    clothesBagsFrioFemininoDistributed: 0,
    quentinhasDistributed: 0,
    cestasBasicasDistributed: 0,
    waterBottlesDistributed: 0,
    hygieneKitsDistributed: 0,
    absorbentKitsDistributed: 0,
    toiletPaperKitsDistributed: 0,
  },
]

// --- FUNÇÃO AUXILIAR DE ROTEAMENTO (MOCK SERVER) ---

export async function executeMockCall(endpoint: string, options: any = {}): Promise<any> {
  const method = (options.method || 'GET').toUpperCase()
  const body = options.body ? JSON.parse(options.body) : null
  const params = options.params || {}

  // Busca do Usuário Autenticado na Store de Zustand
  const { user: currentUser } = useAuthStore.getState()

  // 1. LOGIN
  if (endpoint === 'auth/login' && method === 'POST') {
    const users = getLocalItem(KEYS.USERS, SEED_USERS)
    const matched = users.find((u) => u.email === body.email)
    if (!matched) {
      throw new Error('Usuário não encontrado com este e-mail.')
    }
    // No protótipo, aceitamos qualquer senha ou a senha mock
    if (body.password !== matched.passwordHash && body.password !== '123456') {
      throw new Error('Senha incorreta.')
    }
    if (!matched.isActive) {
      throw new Error('Esta conta está inativa. Contate o Líder.')
    }

    return {
      token: `mock-jwt-token-for-${matched.id}`,
      user: {
        id: matched.id,
        name: matched.name,
        email: matched.email,
        role: matched.role,
        isActive: matched.isActive,
      },
    }
  }

  // --- REGRAS DE AUTORIZAÇÃO BÁSICA ---
  // Apenas simula caso não esteja logado, exceto para login
  if (endpoint !== 'auth/login' && !currentUser) {
    throw new Error('Não autorizado. Sessão inválida.')
  }

  const registeredById = currentUser?.id || 'u3'
  const registeredByName = currentUser?.name || 'Organizador Voluntário'
  const currentUserRole = currentUser?.role || 'Organizer'

  // 2. USUÁRIOS
  if (endpoint.startsWith('users')) {
    const users = getLocalItem(KEYS.USERS, SEED_USERS)

    // GET users
    if (method === 'GET') {
      return users.map((u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, isActive: u.isActive }))
    }

    // POST users (Register)
    if (method === 'POST') {
      if (currentUserRole !== 'Leader' && currentUserRole !== 'SuperAdmin') {
        throw new Error('Apenas líderes ou administradores podem cadastrar novos voluntários.')
      }
      if (users.some((u) => u.email.toLowerCase() === body.email.toLowerCase())) {
        throw new Error('Um voluntário com este e-mail já está cadastrado.')
      }
      const newUser = {
        id: 'u_' + Math.random().toString(36).substr(2, 9),
        name: body.name,
        email: body.email,
        role: body.role,
        isActive: true,
        passwordHash: body.password || '123456',
      }
      users.push(newUser)
      setLocalItem(KEYS.USERS, users)
      return { id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role, isActive: newUser.isActive }
    }

    // PATCH users/{id} (Update)
    const matchId = endpoint.split('/')[1]
    if (matchId) {
      const idx = users.findIndex((u) => u.id === matchId)
      if (idx === -1) throw new Error('Voluntário não encontrado.')

      if (method === 'PATCH') {
        if (currentUserRole !== 'Leader' && currentUserRole !== 'SuperAdmin') {
          throw new Error('Sem permissão para alterar cadastro.')
        }
        users[idx] = { ...users[idx], ...body }
        setLocalItem(KEYS.USERS, users)
        return { id: users[idx].id, name: users[idx].name, email: users[idx].email, role: users[idx].role, isActive: users[idx].isActive }
      }

      if (method === 'DELETE') {
        if (currentUserRole !== 'Leader' && currentUserRole !== 'SuperAdmin') {
          throw new Error('Apenas líderes podem excluir voluntários.')
        }
        users.splice(idx, 1)
        setLocalItem(KEYS.USERS, users)
        return
      }
    }
  }

  // 3. DOÇÕES
  if (endpoint.startsWith('donations')) {
    const donations = getLocalItem(KEYS.DONATIONS, SEED_DONATIONS)
    const inventory = getLocalItem(KEYS.INVENTORY, SEED_INVENTORY)

    // GET donations
    if (method === 'GET' && endpoint === 'donations') {
      let filtered = [...donations]

      // Filtros
      if (params.category && params.category !== 'Todos') {
        filtered = filtered.filter((d) => d.category === params.category)
      }
      if (params.status && params.status !== 'Todos') {
        filtered = filtered.filter((d) => d.status === params.status)
      }

      // Ordenar por criação decrescente
      filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt))

      const totalCount = filtered.length
      const pageNumber = params.pageNumber ? parseInt(params.pageNumber, 10) : 1
      const pageSize = params.pageSize ? parseInt(params.pageSize, 10) : 10
      const totalPages = Math.ceil(totalCount / pageSize) || 1

      const paginated = filtered.slice((pageNumber - 1) * pageSize, pageNumber * pageSize)

      // Regra de segurança: Oculta o doador para quem não é SuperAdmin
      const dtos = paginated.map((d) => ({
        ...d,
        donorName: currentUserRole === 'SuperAdmin' ? d.donorName : 'Doador Oculto',
      }))

      return {
        items: dtos,
        pageNumber,
        pageSize,
        totalCount,
        totalPages,
        hasPreviousPage: pageNumber > 1,
        hasNextPage: pageNumber < totalPages,
      }
    }

    // POST donations
    if (method === 'POST') {
      const category = body.category
      let correctedUnit = 'unidades'
      if (category === 'Clothes') correctedUnit = 'sacos'
      else if (category === 'Food' || category === 'DogFood') correctedUnit = 'kg'

      const newDonation: DonationDto = {
        id: 'd_' + Math.random().toString(36).substr(2, 9),
        donorName: body.donorName,
        category,
        quantity: body.quantity,
        unit: correctedUnit,
        monetaryValue: category === 'Money' ? body.monetaryValue : null,
        status: body.category === 'Clothes' && body.isTriaged ? 'Triaged' : 'Received',
        registeredById,
        registeredByName,
        triagedById: body.category === 'Clothes' && body.isTriaged ? registeredById : null,
        triagedByName: body.category === 'Clothes' && body.isTriaged ? registeredByName : null,
        notes: body.notes || '',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      // Adicionar no inventário automaticamente
      let itemName = ''
      let invCategory: any = 'Food'
      let subCategory: string | null = null

      if (category === 'Clothes') {
        invCategory = 'Clothes'
        if (body.isTriaged) {
          itemName = `Saco de Roupas - ${body.clothesType}`
          subCategory = body.clothesType
        } else {
          itemName = 'Saco de Roupas - Não Triado'
        }
      } else {
        switch (category) {
          case 'Food':
            invCategory = 'Food'
            itemName = 'Alimentos'
            break
          case 'Toothpaste':
            invCategory = 'Hygiene'
            itemName = 'Pasta de dente'
            break
          case 'Toothbrush':
            invCategory = 'Hygiene'
            itemName = 'Escova de dentes'
            break
          case 'Soap':
            invCategory = 'Hygiene'
            itemName = 'Sabonete'
            break
          case 'Pads':
            invCategory = 'Hygiene'
            itemName = 'Kit de absorvente'
            break
          case 'ToiletPaper':
            invCategory = 'Hygiene'
            itemName = 'Kit de papel higiênico'
            break
          case 'DogFood':
            invCategory = 'DogFood'
            itemName = 'Ração de Cachorro'
            break
          case 'PaperStationery':
            invCategory = 'PaperStationery'
            itemName = 'Papelaria'
            break
          case 'KitBags':
            invCategory = 'KitBags'
            itemName = 'Saco para Kit - Grande'
            break
          case 'Water':
            invCategory = 'Food'
            itemName = 'Garrafa de água'
            break
          case 'Money':
            // Dinheiro não entra no inventário diretamente, entra no Fundo Financeiro do caixa.
            break
        }
      }

      if (itemName) {
        const invIdx = inventory.findIndex((i) => i.name.toLowerCase() === itemName.toLowerCase())
        if (invIdx !== -1) {
          inventory[invIdx].quantity += body.quantity
          inventory[invIdx].updatedAt = new Date().toISOString()
        } else {
          inventory.push({
            id: 'i_' + Math.random().toString(36).substr(2, 9),
            name: itemName,
            category: invCategory,
            quantity: body.quantity,
            unit: correctedUnit,
            subCategory,
            updatedAt: new Date().toISOString(),
          })
        }
        setLocalItem(KEYS.INVENTORY, inventory)
      }

      // Se for doação em dinheiro, criamos uma transação de entrada
      if (category === 'Money' && body.monetaryValue > 0) {
        const transactions = getLocalItem(KEYS.TRANSACTIONS, SEED_TRANSACTIONS)
        transactions.push({
          id: 't_' + Math.random().toString(36).substr(2, 9),
          type: 'Inflow',
          donorName: body.donorName,
          amount: body.monetaryValue,
          description: `Doação via formulário de entrada. Ref: ${body.notes || 'S/Ref'}`,
          createdById: registeredById,
          createdByName: registeredByName,
          createdAt: new Date().toISOString(),
          items: [],
        })
        setLocalItem(KEYS.TRANSACTIONS, transactions)
      }

      donations.push(newDonation)
      setLocalItem(KEYS.DONATIONS, donations)
      return newDonation
    }

    // PUT donations/{id}
    const matchId = endpoint.split('/')[1]
    if (matchId) {
      const idx = donations.findIndex((d) => d.id === matchId)
      if (idx === -1) throw new Error('Doação não encontrada.')

      // PATCH status update (donations/{id}/status)
      if (endpoint.endsWith('/status') && method === 'PATCH') {
        const oldStatus = donations[idx].status
        const newStatus = body.status
        donations[idx].status = newStatus
        if (newStatus === 'Triaged') {
          donations[idx].triagedById = registeredById
          donations[idx].triagedByName = registeredByName
        }
        donations[idx].updatedAt = new Date().toISOString()
        setLocalItem(KEYS.DONATIONS, donations)
        return donations[idx]
      }

      // PUT update
      if (method === 'PUT') {
        donations[idx] = {
          ...donations[idx],
          donorName: body.donorName,
          category: body.category,
          quantity: body.quantity,
          monetaryValue: body.category === 'Money' ? body.monetaryValue : null,
          notes: body.notes || '',
          updatedAt: new Date().toISOString(),
        }
        setLocalItem(KEYS.DONATIONS, donations)
        return donations[idx]
      }

      // DELETE
      if (method === 'DELETE') {
        if (currentUserRole !== 'Leader' && currentUserRole !== 'SuperAdmin') {
          throw new Error('Apenas líderes podem excluir registros de doação.')
        }
        donations.splice(idx, 1)
        setLocalItem(KEYS.DONATIONS, donations)
        return
      }
    }
  }

  // 4. INVENTÁRIO
  if (endpoint.startsWith('inventory')) {
    const inventory = getLocalItem(KEYS.INVENTORY, SEED_INVENTORY)

    // GET inventory
    if (endpoint === 'inventory' && method === 'GET') {
      let filtered = [...inventory]
      if (params.category && params.category !== 'Todos') {
        filtered = filtered.filter((i) => i.category === params.category)
      }
      return filtered
    }

    // TRIAGEM DE ROUPAS
    if (endpoint === 'inventory/triage/clothes' && method === 'POST') {
      const sourceName = 'Saco de Roupas - Não Triado'
      const targetName = `Saco de Roupas - ${body.targetType}`

      const srcIdx = inventory.findIndex((i) => i.name === sourceName)
      if (srcIdx === -1 || inventory[srcIdx].quantity < body.sourceQuantity) {
        throw new Error(`Estoque insuficiente de sacos não triados. Disponível: ${srcIdx !== -1 ? inventory[srcIdx].quantity : 0} sacos.`)
      }

      inventory[srcIdx].quantity -= body.sourceQuantity
      inventory[srcIdx].updatedAt = new Date().toISOString()

      let tgtIdx = inventory.findIndex((i) => i.name === targetName)
      if (tgtIdx === -1) {
        const newItem: InventoryItemDto = {
          id: 'i_' + Math.random().toString(36).substr(2, 9),
          name: targetName,
          category: 'Clothes',
          quantity: body.sourceQuantity,
          unit: 'sacos',
          subCategory: body.targetType,
          updatedAt: new Date().toISOString(),
        }
        inventory.push(newItem)
        tgtIdx = inventory.length - 1
      } else {
        inventory[tgtIdx].quantity += body.sourceQuantity
        inventory[tgtIdx].updatedAt = new Date().toISOString()
      }

      setLocalItem(KEYS.INVENTORY, inventory)
      return inventory[tgtIdx]
    }

    // MONTAR KITS HIGIENE
    if (endpoint === 'inventory/assemble/hygiene' && method === 'POST') {
      const qty = body.quantity
      const size = body.bagSize
      const bagName = `Saco para Kit - ${size}`

      const toothpaste = inventory.find((i) => i.name.toLowerCase() === 'pasta de dente')
      const toothbrush = inventory.find((i) => i.name.toLowerCase() === 'escova de dentes')
      const soap = inventory.find((i) => i.name.toLowerCase() === 'sabonete')
      const kitBag = inventory.find((i) => i.name.toLowerCase() === bagName.toLowerCase())

      if (!toothpaste || toothpaste.quantity < qty) throw new Error('Estoque insuficiente de Pasta de dente.')
      if (!toothbrush || toothbrush.quantity < qty) throw new Error('Estoque insuficiente de Escova de dentes.')
      if (!soap || soap.quantity < qty) throw new Error('Estoque insuficiente de Sabonete.')
      if (!kitBag || kitBag.quantity < qty) throw new Error(`Estoque insuficiente de sacos do tamanho ${size}.`)

      // Consome
      toothpaste.quantity -= qty
      toothbrush.quantity -= qty
      soap.quantity -= qty
      kitBag.quantity -= qty

      toothpaste.updatedAt = new Date().toISOString()
      toothbrush.updatedAt = new Date().toISOString()
      soap.updatedAt = new Date().toISOString()
      kitBag.updatedAt = new Date().toISOString()

      let kitItem = inventory.find((i) => i.name.toLowerCase() === 'kit de higiene')
      if (!kitItem) {
        kitItem = {
          id: 'i_' + Math.random().toString(36).substr(2, 9),
          name: 'Kit de Higiene',
          category: 'AssembledKits',
          quantity: qty,
          unit: 'kits',
          updatedAt: new Date().toISOString(),
        }
        inventory.push(kitItem)
      } else {
        kitItem.quantity += qty
        kitItem.updatedAt = new Date().toISOString()
      }

      setLocalItem(KEYS.INVENTORY, inventory)
      return kitItem
    }

    // MONTAR CESTAS BÁSICAS
    if (endpoint === 'inventory/assemble/cestas' && method === 'POST') {
      const qty = body.quantity
      const ingredNames = ['Macarrão', 'Arroz', 'Feijão', 'Açúcar', 'Farinha', 'Sal', 'Óleo']
      const ingreds = ingredNames.map((name) => inventory.find((i) => i.name.toLowerCase() === name.toLowerCase()))

      for (let i = 0; i < ingreds.length; i++) {
        const item = ingreds[i]
        if (!item || item.quantity < qty) {
          throw new Error(`Estoque insuficiente de ${ingredNames[i]}.`)
        }
      }

      // Consome
      ingreds.forEach((item) => {
        if (item) {
          item.quantity -= qty
          item.updatedAt = new Date().toISOString()
        }
      })

      let cestaItem = inventory.find((i) => i.name.toLowerCase() === 'cesta básica')
      if (!cestaItem) {
        cestaItem = {
          id: 'i_' + Math.random().toString(36).substr(2, 9),
          name: 'Cesta Básica',
          category: 'AssembledKits',
          quantity: qty,
          unit: 'cestas',
          updatedAt: new Date().toISOString(),
        }
        inventory.push(cestaItem)
      } else {
        cestaItem.quantity += qty
        cestaItem.updatedAt = new Date().toISOString()
      }

      setLocalItem(KEYS.INVENTORY, inventory)
      return cestaItem
    }

    // MONTAR QUENTINHAS
    if (endpoint === 'inventory/assemble/quentinhas' && method === 'POST') {
      const qty = body.quentinhasProduced
      const reqIngreds = body.ingredients as { itemName: string; quantity: number; unit: string }[]

      // Valida
      for (const ing of reqIngreds) {
        const item = inventory.find((i) => i.name.toLowerCase() === ing.itemName.toLowerCase())
        if (!item || item.quantity < ing.quantity) {
          throw new Error(`Estoque insuficiente para o ingrediente '${ing.itemName}'.`)
        }
      }

      // Consome
      for (const ing of reqIngreds) {
        const item = inventory.find((i) => i.name.toLowerCase() === ing.itemName.toLowerCase())
        if (item) {
          item.quantity -= ing.quantity
          item.updatedAt = new Date().toISOString()
        }
      }

      let quentinha = inventory.find((i) => i.name.toLowerCase() === 'quentinha')
      if (!quentinha) {
        quentinha = {
          id: 'i_' + Math.random().toString(36).substr(2, 9),
          name: 'Quentinha',
          category: 'Food',
          quantity: qty,
          unit: 'unidades',
          updatedAt: new Date().toISOString(),
        }
        inventory.push(quentinha)
      } else {
        quentinha.quantity += qty
        quentinha.updatedAt = new Date().toISOString()
      }

      setLocalItem(KEYS.INVENTORY, inventory)
      return quentinha
    }

    // PUT inventory/{id} (manual adjustment)
    const matchId = endpoint.split('/')[1]
    if (matchId && method === 'PUT') {
      const idx = inventory.findIndex((i) => i.id === matchId)
      if (idx === -1) throw new Error('Item de estoque não encontrado.')

      inventory[idx].quantity = body.quantity
      inventory[idx].updatedAt = new Date().toISOString()
      setLocalItem(KEYS.INVENTORY, inventory)
      return inventory[idx]
    }
  }

  // 5. CAIXA (CASH REGISTER)
  if (endpoint.startsWith('cash-register')) {
    const transactions = getLocalItem(KEYS.TRANSACTIONS, SEED_TRANSACTIONS)

    // GET cash-register/summary
    if (endpoint === 'cash-register/summary' && method === 'GET') {
      const totalInflows = transactions.filter((t) => t.type === 'Inflow').reduce((sum, t) => sum + t.amount, 0)
      const totalOutflows = transactions.filter((t) => t.type === 'Outflow').reduce((sum, t) => sum + t.amount, 0)
      return {
        totalInflows,
        totalOutflows,
        netBalance: totalInflows - totalOutflows,
      }
    }

    // GET cash-register (Transactions list with pagination)
    if (endpoint === 'cash-register' && method === 'GET') {
      let filtered = [...transactions]
      if (params.type && params.type !== 'Todos') {
        filtered = filtered.filter((t) => t.type === params.type)
      }

      filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt))

      const totalCount = filtered.length
      const pageNumber = params.pageNumber ? parseInt(params.pageNumber, 10) : 1
      const pageSize = params.pageSize ? parseInt(params.pageSize, 10) : 10
      const totalPages = Math.ceil(totalCount / pageSize) || 1

      return {
        items: filtered.slice((pageNumber - 1) * pageSize, pageNumber * pageSize),
        pageNumber,
        pageSize,
        totalCount,
        totalPages,
        hasPreviousPage: pageNumber > 1,
        hasNextPage: pageNumber < totalPages,
      }
    }

    // POST cash-register (New transaction)
    if (endpoint === 'cash-register' && method === 'POST') {
      if (currentUserRole !== 'SuperAdmin') {
        throw new Error('Apenas voluntários com perfil SuperAdmin podem registrar transações financeiras.')
      }

      const isOutflow = body.type === 'Outflow'
      const isMarket = body.origin === 'Market'

      const purchaseItems: PurchaseItemDto[] = []
      if (isOutflow && isMarket && body.items) {
        const inventory = getLocalItem(KEYS.INVENTORY, SEED_INVENTORY)

        for (const reqItem of body.items) {
          let correctedUnit = 'unidades'
          const cat = reqItem.category
          if (cat === 'Clothes') correctedUnit = 'sacos'
          else if (cat === 'Food' || cat === 'DogFood') {
            if (reqItem.itemName.toLowerCase() === 'molho de tomate' || reqItem.itemName.toLowerCase() === 'óleo') {
              correctedUnit = 'unidades'
            } else {
              correctedUnit = 'kg'
            }
          }

          const newPurchaseItem: PurchaseItemDto = {
            id: 'pi_' + Math.random().toString(36).substr(2, 9),
            itemName: reqItem.itemName,
            category: cat,
            quantity: reqItem.quantity,
            unit: correctedUnit,
          }
          purchaseItems.push(newPurchaseItem)

          // Incrementa no inventário
          const invIdx = inventory.findIndex((i) => i.name.toLowerCase() === reqItem.itemName.toLowerCase())
          if (invIdx !== -1) {
            inventory[invIdx].quantity += reqItem.quantity
            inventory[invIdx].updatedAt = new Date().toISOString()
          } else {
            inventory.push({
              id: 'i_' + Math.random().toString(36).substr(2, 9),
              name: reqItem.itemName,
              category: cat === 'Hygiene' ? 'Hygiene' : cat === 'Food' ? 'Food' : cat === 'Clothes' ? 'Clothes' : cat === 'AssembledKits' ? 'AssembledKits' : cat,
              quantity: reqItem.quantity,
              unit: correctedUnit,
              updatedAt: new Date().toISOString(),
            })
          }
        }
        setLocalItem(KEYS.INVENTORY, inventory)
      }

      const newTx: FinancialTransactionDto = {
        id: 't_' + Math.random().toString(36).substr(2, 9),
        type: body.type,
        donorName: body.donorName || null,
        amount: body.amount,
        origin: isOutflow ? body.origin : null,
        description: body.description || '',
        createdById: registeredById,
        createdByName: registeredByName,
        createdAt: new Date().toISOString(),
        items: purchaseItems,
      }

      transactions.push(newTx)
      setLocalItem(KEYS.TRANSACTIONS, transactions)
      return newTx
    }
  }

  // 6. AÇÕES SOCIAIS & EXECUÇÕES
  if (endpoint.startsWith('social-actions')) {
    const actions = getLocalItem(KEYS.SOCIAL_ACTIONS, SEED_SOCIAL_ACTIONS)
    const executions = getLocalItem(KEYS.EXECUTIONS, SEED_EXECUTIONS)

    // GET social-actions
    if (endpoint === 'social-actions' && method === 'GET') {
      return actions
    }

    // POST social-actions
    if (endpoint === 'social-actions' && method === 'POST') {
      const newAction: SocialActionDto = {
        id: 'sa_' + Math.random().toString(36).substr(2, 9),
        title: body.title,
        description: body.description || '',
        scheduledDate: body.scheduledDate,
        status: 'Draft',
        createdById: registeredById,
        createdByName: registeredByName,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      actions.push(newAction)
      setLocalItem(KEYS.SOCIAL_ACTIONS, actions)

      // Cria a execução trancada vinculada
      executions.push({
        socialActionId: newAction.id,
        isExecutionUnlocked: false,
        financialCycleCost: 0,
        clothesBagsMasculinoDistributed: 0,
        clothesBagsFemininoDistributed: 0,
        clothesBagsInfantilMDistributed: 0,
        clothesBagsInfantilFDistributed: 0,
        clothesBagsFrioMasculinoDistributed: 0,
        clothesBagsFrioFemininoDistributed: 0,
        quentinhasDistributed: 0,
        cestasBasicasDistributed: 0,
        waterBottlesDistributed: 0,
        hygieneKitsDistributed: 0,
        absorbentKitsDistributed: 0,
        toiletPaperKitsDistributed: 0,
      })
      setLocalItem(KEYS.EXECUTIONS, executions)

      return newAction
    }

    // GET/PUT/PATCH por ID
    const parts = endpoint.split('/')
    const actionId = parts[1]

    if (actionId) {
      const actionIdx = actions.findIndex((a) => a.id === actionId)
      if (actionIdx === -1) throw new Error('Ação social não encontrada.')

      // GET social-actions/{id}
      if (parts.length === 2 && method === 'GET') {
        return actions[actionIdx]
      }

      // PUT social-actions/{id}
      if (parts.length === 2 && method === 'PUT') {
        actions[actionIdx] = {
          ...actions[actionIdx],
          title: body.title,
          description: body.description || '',
          scheduledDate: body.scheduledDate,
          updatedAt: new Date().toISOString(),
        }
        setLocalItem(KEYS.SOCIAL_ACTIONS, actions)
        return actions[actionIdx]
      }

      // PATCH social-actions/{id}/status
      if (parts[2] === 'status' && method === 'PATCH') {
        actions[actionIdx].status = body.status
        actions[actionIdx].updatedAt = new Date().toISOString()
        setLocalItem(KEYS.SOCIAL_ACTIONS, actions)
        return actions[actionIdx]
      }

      // GET social-actions/{id}/execution/history
      if (parts[2] === 'execution' && parts[3] === 'history' && method === 'GET') {
        let exec = executions.find((e) => e.socialActionId === actionId)
        if (!exec) {
          exec = {
            socialActionId: actionId,
            isExecutionUnlocked: false,
            financialCycleCost: 0,
            clothesBagsMasculinoDistributed: 0,
            clothesBagsFemininoDistributed: 0,
            clothesBagsInfantilMDistributed: 0,
            clothesBagsInfantilFDistributed: 0,
            clothesBagsFrioMasculinoDistributed: 0,
            clothesBagsFrioFemininoDistributed: 0,
            quentinhasDistributed: 0,
            cestasBasicasDistributed: 0,
            waterBottlesDistributed: 0,
            hygieneKitsDistributed: 0,
            absorbentKitsDistributed: 0,
            toiletPaperKitsDistributed: 0,
          }
          executions.push(exec)
          setLocalItem(KEYS.EXECUTIONS, executions)
        }
        return exec
      }

      // POST social-actions/{id}/execution/unlock
      if (parts[2] === 'execution' && parts[3] === 'unlock' && method === 'POST') {
        if (currentUserRole !== 'SuperAdmin') {
          throw new Error('Apenas voluntários com perfil SuperAdmin podem destrancar a execução física.')
        }
        const execIdx = executions.findIndex((e) => e.socialActionId === actionId)
        if (execIdx !== -1) {
          executions[execIdx].isExecutionUnlocked = true
          executions[execIdx].unlockedAt = new Date().toISOString()
          executions[execIdx].unlockedByName = registeredByName
          setLocalItem(KEYS.EXECUTIONS, executions)
        }
        return
      }

      // POST social-actions/{id}/execution/distribute (distribuição em campo)
      if (parts[2] === 'execution' && parts[3] === 'distribute' && method === 'POST') {
        const execIdx = executions.findIndex((e) => e.socialActionId === actionId)
        if (execIdx === -1 || !executions[execIdx].isExecutionUnlocked) {
          throw new Error('A execução física está trancada.')
        }

        const inventory = getLocalItem(KEYS.INVENTORY, SEED_INVENTORY)
        const donations = getLocalItem(KEYS.DONATIONS, SEED_DONATIONS)

        // Auxiliar de dedução e validação de estoque
        const deductStock = (name: string, qty: number) => {
          if (qty <= 0) return
          const item = inventory.find((i) => i.name.toLowerCase() === name.toLowerCase())
          if (!item || item.quantity < qty) {
            throw new Error(`Estoque insuficiente para '${name}'. Disponível: ${item ? item.quantity : 0}.`)
          }
          item.quantity -= qty
          item.updatedAt = new Date().toISOString()
        }

        // Dedução das roupas
        if (body.clothesBags) {
          for (const bag of body.clothesBags) {
            deductStock(`Saco de Roupas - ${bag.type}`, bag.quantity)
          }
        }

        // Dedução dos outros itens
        deductStock('Quentinha', body.quentinhas)
        deductStock('Cesta Básica', body.cestasBasicas)
        deductStock('Garrafa de água', body.waterBottles)
        deductStock('Kit de Higiene', body.hygieneKits)
        deductStock('Kit de absorvente', body.absorbentKits)
        deductStock('Kit de papel higiênico', body.toiletPaperKits)

        // Atualiza a execução com os acumulados distribuídos
        const ex = executions[execIdx]
        if (body.clothesBags) {
          ex.clothesBagsMasculinoDistributed += body.clothesBags.find((b: any) => b.type === 'Masculino')?.quantity || 0
          ex.clothesBagsFemininoDistributed += body.clothesBags.find((b: any) => b.type === 'Feminino')?.quantity || 0
          ex.clothesBagsInfantilMDistributed += body.clothesBags.find((b: any) => b.type === 'Infantil Masculino')?.quantity || 0
          ex.clothesBagsInfantilFDistributed += body.clothesBags.find((b: any) => b.type === 'Infantil Feminino')?.quantity || 0
          ex.clothesBagsFrioMasculinoDistributed += body.clothesBags.find((b: any) => b.type === 'Roupa de Frio Masculino')?.quantity || 0
          ex.clothesBagsFrioFemininoDistributed += body.clothesBags.find((b: any) => b.type === 'Roupa de Frio Feminino')?.quantity || 0
        }
        ex.quentinhasDistributed += body.quentinhas
        ex.cestasBasicasDistributed += body.cestasBasicas
        ex.waterBottlesDistributed += body.waterBottles
        ex.hygieneKitsDistributed += body.hygieneKits
        ex.absorbentKitsDistributed += body.absorbentKits
        ex.toiletPaperKitsDistributed += body.toiletPaperKits

        // Grava alterações de estoque e execução
        setLocalItem(KEYS.INVENTORY, inventory)
        setLocalItem(KEYS.EXECUTIONS, executions)

        // Adiciona os registros de logs de distribuição como doações do tipo "Distributed"
        const actionTitle = actions[actionIdx].title
        const addDistributionLog = (cat: any, qty: number, unit: string, notes: string) => {
          if (qty <= 0) return
          donations.push({
            id: 'd_' + Math.random().toString(36).substr(2, 9),
            donorName: `Ação: ${actionTitle}`,
            category: cat,
            quantity: qty,
            unit,
            status: 'Distributed',
            registeredById,
            registeredByName,
            notes,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          })
        }

        if (body.clothesBags) {
          for (const bag of body.clothesBags) {
            addDistributionLog('Clothes', bag.quantity, 'sacos', `Saco de Roupas - ${bag.type} levado para ação`)
          }
        }

        addDistributionLog('Food', body.quentinhas, 'unidades', 'Quentinhas distribuídas')
        addDistributionLog('Food', body.cestasBasicas, 'unidades', 'Cestas Básicas distribuídas')
        addDistributionLog('Water', body.waterBottles, 'unidades', 'Garrafas de água distribuídas')
        addDistributionLog('HygieneKits', body.hygieneKits, 'unidades', 'Kits de Higiene distribuídos')
        addDistributionLog('Pads', body.absorbentKits, 'unidades', 'Kits de absorvente distribuídos')
        addDistributionLog('ToiletPaper', body.toiletPaperKits, 'unidades', 'Kits de papel higiênico distribuídos')

        setLocalItem(KEYS.DONATIONS, donations)
        return
      }
    }
  }

  throw new Error(`Endpoint ou Método não suportado no Mock API: ${method} ${endpoint}`)
}
