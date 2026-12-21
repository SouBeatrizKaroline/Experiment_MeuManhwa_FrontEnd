import { useState } from 'react'
import { Bookmark, BookOpen, ArrowUpRight } from 'lucide-react'
import { validCover } from '../catalog.js'

export function Cover({ book }) {
  const [failed, setFailed] = useState(false)
  return (
    <span className="cover">
      {validCover(book.imagem) && !failed ? (
        <img
          alt=""
          loading="lazy"
          referrerPolicy="no-referrer"
          src={book.imagem}
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="fallback" aria-hidden="true">
          <BookOpen size={32} />
          {book.obra}
        </span>
      )}
    </span>
  )
}

export function Book({ book, saved, onToggle, onOpen }) {
  return (
    <li className="book">
      <button className="open" onClick={onOpen} aria-haspopup="dialog">
        <Cover key={book.imagem} book={book} />
        <span className="title">
          {book.obra}
          <ArrowUpRight size={18} />
        </span>
      </button>
      <button
        className="bookmark"
        aria-pressed={saved}
        aria-label={'Minha lista · ' + book.obra}
        title={saved ? 'Remover da lista' : 'Salvar na lista'}
        onClick={onToggle}
      >
        <Bookmark fill={saved ? 'currentColor' : 'none'} size={21} />
      </button>
    </li>
  )
}
