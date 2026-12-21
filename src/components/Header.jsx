import { BookOpen, Plus, Sparkles } from 'lucide-react'

export function Header({ onAdd }) {
  return (
    <header>
      <div className="wrap bar">
        <a className="brand" href="#inicio">
          <BookOpen aria-hidden="true" />
          Meu Manhwa
        </a>
        <button className="primary" onClick={onAdd}>
          <Plus size={19} />
          Indicar obra
        </button>
      </div>
      <div className="wrap hero">
        <div className="night" aria-hidden="true">
          <div className="moon" />
          <div className="ridge" />
          <div className="ridge near" />
          <i />
          <i />
          <i />
        </div>
        <div className="intro">
          <span className="eyebrow">
            <Sparkles size={16} /> Refúgio Nerdolas
          </span>
          <h1>
            Qual vai ser sua
            <br />
            <em>próxima leitura?</em>
          </h1>
          <p>Manhwas, mangás e webtoons indicados por quem lê.</p>
        </div>
      </div>
    </header>
  )
}
