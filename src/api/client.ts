import { executeMockCall } from './mockDb'

interface RequestOptions extends RequestInit {
  params?: Record<string, string>
}

// Simulador de requisição assíncrona para manter a experiência fiel (spinners, skeletons)
export async function apiFetch<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  // Atraso artificial de rede de 300ms para apresentação visual fidedigna
  await new Promise((resolve) => setTimeout(resolve, 300))
  
  try {
    const result = await executeMockCall(endpoint, options)
    return result as T
  } catch (error: any) {
    // Propaga mensagens de erro de negócio originais do backend
    throw new Error(error.message || 'Erro inesperado na chamada simulada.')
  }
}
