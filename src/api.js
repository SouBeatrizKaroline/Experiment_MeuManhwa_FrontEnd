import { isBook } from './catalog.js'

const base =
  import.meta.env?.VITE_API_URL?.trim() ||
  (import.meta.env?.DEV ? 'http://127.0.0.1:3333' : 'https://meumanhwa-backend.onrender.com')
const endpoint = base.replace(/\/+$/, '') + '/manhwas'

async function request(options, message) {
  const controller = new AbortController()
  const cancel = () => controller.abort()
  const timeout = setTimeout(cancel, 30000)
  const signal = options.signal
  signal?.addEventListener('abort', cancel)
  try {
    const response = await fetch(endpoint, { ...options, signal: controller.signal })
    const body = await response.json()
    if (response.ok) return body
    if (response.status === 400 && typeof body?.error === 'string') message = body.error
  } catch {
    // A API pode estar inativa ou retornar uma página HTML do provedor.
  } finally {
    clearTimeout(timeout)
    signal?.removeEventListener('abort', cancel)
  }
  throw new Error(message)
}

export async function loadCatalog(signal) {
  const data = await request({ signal }, 'Não foi possível carregar a estante.')
  if (!Array.isArray(data)) throw new Error('Resposta inesperada do catálogo.')
  const books = data.filter(isBook)
  if (data.length && !books.length) throw new Error('As indicações recebidas são inválidas.')
  return books.sort((a, b) => b._id.localeCompare(a._id))
}

export async function recommend(book) {
  const message = 'Não foi possível confirmar o envio. Confira a estante antes de tentar de novo.'
  const result = await request(
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(book),
    },
    message,
  )
  if (!isBook(result)) throw new Error(message)
  return result
}
