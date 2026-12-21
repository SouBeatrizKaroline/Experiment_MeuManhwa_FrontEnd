import { useEffect, useRef, useState } from 'react'
import { Bookmark, Library, Search, X } from 'lucide-react'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { Book, Cover } from './components/Book'
import { RecommendationForm } from './components/RecommendationForm'
import { loadCatalog } from './api'
import { findBooks, prepend, readSaved } from './catalog'

function App() {
  const [books, setBooks] = useState([])
  const [saved, setSaved] = useState(readSaved)
  const [mine, setMine] = useState(false)
  const [query, setQuery] = useState('')
  const [order, setOrder] = useState('recent')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(true)
  const [attempt, setAttempt] = useState(0)
  const [selected, setSelected] = useState(null)
  const form = useRef(null)
  const details = useRef(null)

  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    setPending(true)
    setError('')
    loadCatalog(signal)
      .then((items) => {
        if (!signal.aborted) setBooks(items)
      })
      .catch((err) => {
        if (!signal.aborted) setError(err.message)
      })
      .finally(() => {
        if (!signal.aborted) setPending(false)
      })
    return () => controller.abort()
  }, [attempt])

  useEffect(() => {
    if (selected) details.current.showModal()
  }, [selected])

  const catalog = new Map(books.map((book) => [book._id, book]))
  const savedIds = new Set(saved.map((book) => book._id))
  const list = mine ? saved.map((item) => catalog.get(item._id) || item) : books
  const matches = findBooks(list, query, order)

  function toggle(book) {
    const remove = savedIds.has(book._id)
    const next = remove ? saved.filter((item) => item._id !== book._id) : prepend(saved, book)
    setSaved(next)
    try {
      localStorage.setItem('meu-manhwa:lista', JSON.stringify(next))
      setNotice(remove ? 'Obra removida da sua lista.' : 'Obra salva neste navegador.')
    } catch {
      setNotice('Armazenamento indisponível. A alteração vale apenas nesta página.')
    }
  }

  function changeList(value) {
    setMine(value)
    setQuery('')
    setNotice('')
  }

  function created(book) {
    changeList(false)
    setOrder('recent')
    setBooks((current) => prepend(current, book))
    setNotice('Indicação publicada! ' + book.obra + ' entrou na estante.')
    if (pending) setAttempt((value) => value + 1)
  }

  const openForm = () => form.current.showModal()
  return (
    <div id="inicio">
      <Header onAdd={openForm} />
      <main className="wrap">
        <div className="toolbar">
          <div className="tabs" role="group" aria-label="Estante">
            <button aria-pressed={!mine} onClick={() => changeList(false)}>
              <Library size={19} />
              Explorar
            </button>
            <button aria-pressed={mine} onClick={() => changeList(true)}>
              <Bookmark size={18} />
              Minha lista <small>{saved.length}</small>
            </button>
          </div>
          <div className="filters">
            <label className="search">
              <Search size={19} />
              <input
                aria-label="Buscar por título ou sinopse"
                placeholder="Buscar obras"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
            <select aria-label="Ordenar" value={order} onChange={(e) => setOrder(e.target.value)}>
              <option value="recent">{mine ? 'Últimos salvos' : 'Mais recentes'}</option>
              <option value="title">Título A–Z</option>
            </select>
          </div>
        </div>
        <div role="status" className="notice">
          {notice}
        </div>
        {!mine && pending && (
          <p role="status" className="empty">
            Carregando a estante…
          </p>
        )}
        {!mine && error && (
          <div className="empty" role="alert">
            {error}
            <button onClick={() => setAttempt((value) => value + 1)}>Tentar novamente</button>
          </div>
        )}
        {((!pending && !error) || mine || matches.length > 0) &&
          (matches.length ? (
            <>
              <p className="count" aria-live="polite">
                {matches.length} {matches.length === 1 ? 'obra' : 'obras'}
              </p>
              <ul className="grid">
                {matches.map((book) => (
                  <Book
                    key={book._id}
                    book={book}
                    saved={savedIds.has(book._id)}
                    onToggle={() => toggle(book)}
                    onOpen={() => setSelected(book)}
                  />
                ))}
              </ul>
            </>
          ) : (
            <div className="empty">
              {query.trim() ? (
                <>
                  Nenhuma obra encontrada.<button onClick={() => setQuery('')}>Limpar busca</button>
                </>
              ) : mine ? (
                <>
                  Use o marcador de uma capa para salvar a obra neste navegador.
                  <button onClick={() => changeList(false)}>Explorar obras</button>
                </>
              ) : (
                <>
                  A estante está vazia.<button onClick={openForm}>Fazer a primeira indicação</button>
                </>
              )}
            </div>
          ))}
      </main>
      <Footer />
      <RecommendationForm dialog={form} onCreated={created} />
      <dialog
        ref={details}
        className="details"
        aria-labelledby="book-title"
        onClose={() => setSelected(null)}
      >
        <button className="close" aria-label="Fechar" onClick={() => details.current.close()}>
          <X />
        </button>
        {selected && (
          <>
            <Cover book={selected} />
            <h2 id="book-title">{selected.obra}</h2>
            <h3>Sinopse</h3>
            <p>{selected.sinopse}</p>
            <h3>Opinião de quem indicou</h3>
            <p>{selected.opiniao}</p>
            <button className="primary" onClick={() => toggle(selected)}>
              <Bookmark size={17} />
              {savedIds.has(selected._id) ? 'Remover da lista' : 'Salvar na lista'}
            </button>
          </>
        )}
      </dialog>
    </div>
  )
}

export default App
