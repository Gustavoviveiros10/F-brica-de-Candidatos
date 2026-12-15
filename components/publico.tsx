import Link from "next/link";
import { Marca } from "@/components/marca";

// Peças comuns das páginas públicas (início, empresas, candidatos): topo escuro, rodapé, seta e dúvidas.
export const EMPRESA = "/empresas";
export const CANDIDATO = "/sou-profissional";

export function Seta() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function TopoPublico({ children }: { children?: React.ReactNode }) {
  return (
    <header className="in-topo in-topo-escuro">
      <div className="wrap in-topo-row">
        <Marca />
        <nav className="in-topo-acoes" aria-label="Acesso">
          {children ?? (
            <>
              <Link className="in-topo-link hide-s" href={EMPRESA}>Sou empresa</Link>
              <Link className="in-topo-link hide-s" href={CANDIDATO}>Sou candidato</Link>
              <Link className="btn btn-secondary btn-sm" href="/entrar">Entrar</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export function RodapePublico() {
  return (
    <footer className="rod rod-a">
      <div className="wrap rod-a-in">
        <Link className="rod-marca" href="/" aria-label="Fábrica de Candidatos, ir para o início">
          <span className="rod-logo"><img src="/img/logo_s.png" alt="" /></span>
          <span className="rod-nome"><b>Fábrica de Candidatos</b></span>
        </Link>
        <nav className="rod-links" aria-label="Rodapé">
          <Link href={EMPRESA}>Para empresas</Link>
          <Link href={CANDIDATO}>Para candidatos</Link>
          <Link href="/entrar">Entrar</Link>
        </nav>
        <div className="rod-legal">
          <Link href="/termos">Termos</Link>
          <Link href="/privacidade">Privacidade</Link>
          <span>© 2026</span>
        </div>
      </div>
    </footer>
  );
}

export function Duvidas({ titulo, itens }: { titulo: string; itens: { p: string; r: string }[] }) {
  return (
    <section className="pb-sec" id="perguntas">
      <div className="wrap pb-estreito">
        <span className="in-eyebrow">Dúvidas</span>
        <h2 className="display pb-h2">{titulo}</h2>
        <div className="pb-faq">
          {itens.map((i) => (
            <details key={i.p}>
              <summary>{i.p}<span aria-hidden="true">+</span></summary>
              <p>{i.r}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Passos({ id, eyebrow, titulo, itens }: { id?: string; eyebrow: string; titulo: string; itens: { t: string; d: string }[] }) {
  return (
    <section className="pb-sec pb-escuro" id={id}>
      <div className="wrap">
        <span className="in-eyebrow in-eyebrow-claro">{eyebrow}</span>
        <h2 className="display pb-h2">{titulo}</h2>
        <ol className="pb-passos">
          {itens.map((i, n) => (
            <li key={i.t}>
              <span className="pb-passo-n">0{n + 1}</span>
              <b>{i.t}</b>
              <span>{i.d}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
