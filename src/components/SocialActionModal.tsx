import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { X, Loader2 } from 'lucide-react'
import type { SocialActionDto } from '../hooks/useSocialActions'

const actionSchema = z.object({
  title: z
    .string()
    .min(1, 'O título é obrigatório.')
    .max(100, 'O título deve ter no máximo 100 caracteres.'),
  description: z
    .string()
    .max(500, 'A descrição deve ter no máximo 500 caracteres.')
    .optional(),
  scheduledDate: z
    .string()
    .min(1, 'A data é obrigatória.')
    .refine((val) => {
      const parts = val.split('-')
      if (parts.length !== 3) return false
      const month = parseInt(parts[1], 10)
      return month % 2 === 0
    }, 'A data deve cair em um dos meses permitidos (fevereiro, abril, junho, agosto, outubro ou dezembro).'),
})

type ActionFormValues = z.infer<typeof actionSchema>

interface SocialActionModalProps {
  isOpen: boolean
  onClose: () => void
  bimesterMonth?: number
  year: number
  actionToEdit?: SocialActionDto
  onSubmit: (values: ActionFormValues) => void
  isSubmitting: boolean
}

export function SocialActionModal({
  isOpen,
  onClose,
  bimesterMonth,
  year,
  actionToEdit,
  onSubmit,
  isSubmitting,
}: SocialActionModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ActionFormValues>({
    resolver: zodResolver(actionSchema),
    defaultValues: {
      title: '',
      description: '',
      scheduledDate: '',
    },
  })

  useEffect(() => {
    if (isOpen) {
      if (actionToEdit) {
        reset({
          title: actionToEdit.title,
          description: actionToEdit.description || '',
          scheduledDate: actionToEdit.scheduledDate,
        })
      } else {
        // Define data inicial sugerida para o primeiro dia do mês do bimestre
        const monthPad = bimesterMonth ? String(bimesterMonth).padStart(2, '0') : '02'
        reset({
          title: '',
          description: '',
          scheduledDate: `${year}-${monthPad}-15`,
        })
      }
    }
  }, [isOpen, actionToEdit, bimesterMonth, year, reset])

  if (!isOpen) return null

  const getMonthName = (monthNum?: number) => {
    const names = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ]
    return monthNum ? names[monthNum - 1] : ''
  }

  const handleFormSubmit = (values: ActionFormValues) => {
    // Validação extra opcional: garantir que a data corresponde ao bimestre correto
    if (bimesterMonth) {
      const selectedMonth = parseInt(values.scheduledDate.split('-')[1], 10)
      if (selectedMonth !== bimesterMonth) {
        alert(`A data escolhida deve cair no mês de ${getMonthName(bimesterMonth)}.`)
        return
      }
    }
    onSubmit(values)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden border border-neutral-100 shadow-xl">
        <div className="flex justify-between items-center p-5 border-b border-neutral-100 bg-neutral-50/50">
          <h3 className="font-extrabold text-neutral-900 text-sm">
            {actionToEdit ? 'Editar Ação Social' : `Agendar Ação - ${getMonthName(bimesterMonth)}`}
          </h3>
          <button onClick={onClose} className="p-1 hover:bg-neutral-200 rounded-lg transition-colors cursor-pointer">
            <X className="h-4 w-4 text-neutral-400" />
          </button>
        </div>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="p-5 space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Título</label>
            <input
              type="text"
              {...register('title')}
              placeholder="Ex: Ação social de inverno"
              className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:bg-white transition-all"
            />
            {errors.title && <p className="text-[10px] text-red-600 font-semibold mt-1">{errors.title.message}</p>}
          </div>

          <div>
            <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Descrição</label>
            <textarea
              {...register('description')}
              placeholder="Ex: Distribuição de cobertores e sopa para moradores de rua"
              rows={3}
              className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:bg-white transition-all resize-none"
            />
            {errors.description && <p className="text-[10px] text-red-600 font-semibold mt-1">{errors.description.message}</p>}
          </div>

          <div>
            <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider mb-1">Data Agendada</label>
            <input
              type="date"
              {...register('scheduledDate')}
              className="w-full bg-neutral-50 border border-neutral-200 rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:bg-white transition-all"
            />
            {errors.scheduledDate && <p className="text-[10px] text-red-600 font-semibold mt-1">{errors.scheduledDate.message}</p>}
          </div>

          <div className="flex gap-3 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 rounded-xl text-xs font-semibold transition-all cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-semibold shadow transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Salvar Ação'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
