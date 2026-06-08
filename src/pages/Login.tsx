import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { apiFetch } from '../api/client'
import { Heart, Lock, Mail, Loader2, AlertCircle } from 'lucide-react'
import logo from '../assets/logo.png'

const loginSchema = z.object({
  email: z.string().min(1, 'O e-mail é obrigatório').email('E-mail inválido'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
})

type LoginFormInputs = z.infer<typeof loginSchema>

export function Login() {
  const { login } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const from = location.state?.from?.pathname || '/'

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginFormInputs) => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await apiFetch<{ token: string; user: any }>('auth/login', {
        method: 'POST',
        body: JSON.stringify(data),
      })
      login(response.token, response.user)
      navigate(from, { replace: true })
    } catch (err: any) {
      setError(err.message || 'Erro ao realizar login. Verifique suas credenciais.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-emerald-900 to-neutral-950 flex items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Decorative Glow Elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2"></div>

      <div className="max-w-md w-full bg-white/10 backdrop-blur-md border border-white/10 rounded-3xl p-8 shadow-2xl relative z-10 animate-fadeIn">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-white p-2 rounded-2xl shadow-lg mb-4 flex items-center justify-center transform hover:scale-105 transition-transform duration-300">
            <img src={logo} alt="Mãos de Ajudar Logo" className="h-16 w-16 object-contain" />
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">Mãos de Ajudar</h2>
          <p className="text-emerald-200/60 text-xs mt-1 font-medium uppercase tracking-widest text-center">Gestão de Ações Sociais</p>
        </div>

        {error && (
          <div id="error-alert" className="bg-red-500/20 border border-red-500/30 text-red-100 rounded-xl p-3.5 mb-6 text-xs flex items-start gap-2.5 animate-shake">
            <AlertCircle className="h-4.5 w-4.5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-emerald-200/80 uppercase tracking-wider mb-1">E-mail</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-200/40" />
              <input
                id="input-email"
                type="email"
                {...register('email')}
                placeholder="voluntario@email.com"
                className="w-full bg-white/5 border border-white/10 text-white rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 focus:bg-white/10 placeholder-white/20 transition-all"
              />
            </div>
            {errors.email && <p className="text-red-300 text-xs mt-1 font-medium">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-[10px] font-bold text-emerald-200/80 uppercase tracking-wider mb-1">Senha</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-200/40" />
              <input
                id="input-password"
                type="password"
                {...register('password')}
                placeholder="••••••••"
                className="w-full bg-white/5 border border-white/10 text-white rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 focus:bg-white/10 placeholder-white/20 transition-all"
              />
            </div>
            {errors.password && <p className="text-red-300 text-xs mt-1 font-medium">{errors.password.message}</p>}
          </div>

          <button
            id="btn-login"
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800/50 text-white font-semibold rounded-xl text-sm shadow-lg shadow-emerald-950/50 hover:shadow-emerald-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer mt-6"
          >
            {isLoading ? <Loader2 className="h-4.5 w-4.5 animate-spin" /> : <Heart className="h-4.5 w-4.5 fill-current" />}
            Entrar no Painel
          </button>
        </form>
      </div>
    </div>
  )
}
