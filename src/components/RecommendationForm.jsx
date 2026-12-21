import { useState } from 'react'
import { Send, X } from 'lucide-react'
import { limits, validCover } from '../catalog'
import { recommend } from '../api'

export function RecommendationForm({ dialog, onCreated }) {
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    if (sending) return
    const form = event.currentTarget
    const book = Object.fromEntries([...new FormData(form)].map(([key, value]) => [key, value.trim()]))
    if (Object.values(book).some((value) => !value)) return setError('Preencha todos os campos.')
    if (!validCover(book.imagem)) return setError('Use um link HTTP ou HTTPS sem usuário ou senha.')
    setSending(true)
    setError('')
    try {
      const result = await recommend(book)
      form.reset()
      dialog.current.close()
      onCreated(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="form-title"
      onCancel={(e) => {
        if (sending) e.preventDefault()
      }}
    >
      <button
        className="close"
        aria-label="Fechar"
        disabled={sending}
        onClick={() => dialog.current.close()}
      >
        <X />
      </button>
      <h2 id="form-title">Indicar obra</h2>
      <p>Todos os campos serão públicos. Evite spoilers!</p>
      <form onSubmit={submit} onInput={() => setError('')}>
        <fieldset disabled={sending}>
          <label>
            Título
            <input autoFocus name="obra" required maxLength={limits.obra} />
          </label>
          <label>
            Link da capa
            <input type="url" placeholder="https://…" name="imagem" required maxLength={limits.imagem} />
          </label>
          <label>
            Sinopse
            <textarea rows="3" name="sinopse" required maxLength={limits.sinopse} />
          </label>
          <label>
            Sua opinião
            <textarea rows="3" name="opiniao" required maxLength={limits.opiniao} />
          </label>
          {error && <p role="alert">{error}</p>}
          <button className="primary">
            <Send size={17} />
            {sending ? 'Enviando…' : 'Publicar indicação'}
          </button>
        </fieldset>
      </form>
    </dialog>
  )
}
