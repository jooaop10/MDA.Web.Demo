import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { X, Plus, Trash2, Edit2, Loader2, ArrowLeft } from 'lucide-react'
import { useUsers, useRegisterUser, useUpdateUser, useDeleteUser } from '../hooks/useUsers'
import type { UserDto } from '../hooks/useUsers'

const schema = z.object({
  name: z.string().min(1, 'Nome é obrigatório.').max(100),
  email: z.string().email('E-mail inválido.'),
  password: z.string().optional(),
  role: z.enum(['Leader', 'Organizer']),
})

type FormVal = z.infer<typeof schema>

interface Props {
  isOpen: boolean
  onClose: () => void
}

export function UsersManagementModal({ isOpen, onClose }: Props) {
  const [editingUser, setEditingUser] = useState<UserDto | null>(null)
  const [showForm, setShowForm] = useState(false)

  const { data: users = [], isLoading } = useUsers()
  const registerMut = useRegisterUser()
  const updateMut = useUpdateUser()
  const deleteMut = useDeleteUser()

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormVal>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '', role: 'Organizer' },
  })

  useEffect(() => {
    if (isOpen) {
      setShowForm(false)
      setEditingUser(null)
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleEdit = (user: UserDto) => {
    setEditingUser(user)
    reset({ name: user.name, email: user.email, password: '', role: user.role === 'SuperAdmin' ? 'Leader' : user.role as any })
    setShowForm(true)
  }

  const handleDelete = (id: string) => {
    if (window.confirm('Excluir este voluntário permanentemente?')) {
      deleteMut.mutate(id, { onError: (err) => alert(err.message) })
    }
  }

  const onSubmit = (values: FormVal) => {
    if (!editingUser && !values.password) {
      alert('A senha é obrigatória para novos voluntários.')
      return
    }
    const req = { ...values, password: values.password || undefined }
    
    const promise = editingUser 
      ? updateMut.mutateAsync({ id: editingUser.id, data: { name: values.name, email: values.email, role: values.role } })
      : registerMut.mutateAsync(req as any)

    promise
      .then(() => {
        setShowForm(false)
        setEditingUser(null)
        reset()
      })
      .catch((err) => alert(err.message))
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-2xl w-full max-w-lg border shadow-xl max-h-[85vh] flex flex-col overflow-hidden">
        <div className="flex justify-between items-center p-5 border-b border-neutral-100 bg-neutral-50/50">
          <h3 className="font-extrabold text-neutral-900 text-sm">Gestão de Voluntários</h3>
          <button onClick={onClose} className="p-1 hover:bg-neutral-200 rounded-lg cursor-pointer">
            <X className="h-4 w-4 text-neutral-400" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-grow">
          {showForm ? (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <button type="button" onClick={() => { setShowForm(false); setEditingUser(null); }} className="text-neutral-500 hover:text-neutral-900 flex items-center gap-1 text-xs font-semibold cursor-pointer mb-2">
                <ArrowLeft className="h-3.5 w-3.5" /> Voltar para a Lista
              </button>
              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Nome</label>
                <input type="text" {...register('name')} className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:bg-white" />
                {errors.name && <p className="text-[10px] text-red-600 font-semibold mt-1">{errors.name.message}</p>}
              </div>
              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">E-mail</label>
                <input type="email" {...register('email')} className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:bg-white" />
                {errors.email && <p className="text-[10px] text-red-600 font-semibold mt-1">{errors.email.message}</p>}
              </div>
              {!editingUser && (
                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Senha Inicial</label>
                  <input type="password" {...register('password')} className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:bg-white" />
                </div>
              )}
              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Função / Cargo</label>
                <select {...register('role')} className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:bg-white">
                  <option value="Organizer">Organizador</option>
                  <option value="Leader">Líder</option>
                </select>
              </div>
              <button type="submit" disabled={registerMut.isPending || updateMut.isPending} className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold shadow flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50">
                {(registerMut.isPending || updateMut.isPending) ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Salvar Alterações'}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <p className="text-xs text-neutral-500 font-semibold">{users.length} voluntários na equipe</p>
                <button type="button" onClick={() => { reset({ name: '', email: '', password: '', role: 'Organizer' }); setShowForm(true); }} className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer">
                  <Plus className="h-3 w-3" /> Adicionar Voluntário
                </button>
              </div>

              {isLoading ? (
                <div className="py-8 flex justify-center text-xs text-neutral-400 font-semibold"><Loader2 className="h-4 w-4 animate-spin text-emerald-700 mr-2" /> Carregando equipe...</div>
              ) : (
                <div className="divide-y divide-neutral-100 max-h-[50vh] overflow-y-auto">
                  {users.map((u) => (
                    <div key={u.id} className="py-3.5 flex justify-between items-center hover:bg-neutral-50/50 px-2 rounded-xl transition-colors">
                      <div>
                        <h4 className="font-bold text-neutral-900 text-xs">{u.name}</h4>
                        <p className="text-[10px] text-neutral-400 mt-0.5">{u.email} • <span className="font-semibold text-emerald-700">{u.role === 'SuperAdmin' ? 'SuperAdmin' : u.role === 'Leader' ? 'Líder' : 'Organizador'}</span></p>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => handleEdit(u)} className="p-1.5 hover:bg-neutral-100 rounded-lg border border-neutral-200 text-neutral-500 hover:text-neutral-800 transition-all cursor-pointer"><Edit2 className="h-3.5 w-3.5" /></button>
                        {u.role !== 'SuperAdmin' && (
                          <button onClick={() => handleDelete(u.id)} className="p-1.5 hover:bg-neutral-100 rounded-lg border border-neutral-200 text-red-500 hover:text-red-700 hover:bg-red-50/20 transition-all cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
