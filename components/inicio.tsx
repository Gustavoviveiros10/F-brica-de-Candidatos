import Link from "next/link";
import { Marca } from "@/components/marca";

// Página inicial: só apresenta a Fábrica e manda cada público pro seu lado.
// Empresa -> /empresas (página completa de quem contrata). Candidato -> /sou-profissional (cadastro).
const EMPRESA = "/empresas";
const CANDIDATO = "/sou-profissional";

function Seta() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function Topo() {
  return (
    <header className="in-topo in-topo-escuro">
      <div className="wrap in-topo-row">
        <Marca />
        <nav className="in-topo-acoes" aria-label="Acesso">
          <Link className="in-topo-link hide-s" href={EMPRESA}>Sou empresa</Link>
          <Link className="in-topo-link hide-s" href={CANDIDATO}>Sou candidato</Link>
          <Link className="btn btn-secondary btn-sm" href="/entrar">Entrar</Link>
        </nav>
      </div>
    </header>
  );
}

function Rodape() {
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

export type AreaCadastro = { categoria: string; total: number };

const NOMES_AREAS: Record<string, string> = {
  producao: "Produção e qualidade",
  logistica: "Motoristas e logística",
  empilhadeira: "Empilhadeira e movimentação",
  manutencao: "Manutenção industrial",
  ferramentaria: "Ferramentaria e usinagem",
  solda: "Solda e caldeiraria",
};

const CONFIANCA: { titulo: string; texto: string }[] = [
  { titulo: "Perfis em dia", texto: "Cada perfil mostra a data do cadastro. Quem não atualiza há mais de 150 dias sai da busca." },
  { titulo: "Ordenados por distância", texto: "Você busca pelo CEP da vaga e vê primeiro quem mora mais perto." },
  { titulo: "Temperatura do candidato", texto: "Quente, morno ou frio: você vê na hora quem está disponível para começar já." },
  { titulo: "Contato protegido", texto: "O telefone só aparece para a empresa cadastrada que liberar o contato." },
  { titulo: "LGPD", texto: "Os dados do candidato são usados só para recrutamento, seguindo a LGPD." },
  { titulo: "Empresa identificada", texto: "Só empresa com CNPJ cadastrado consegue liberar contato." },
];

const numero = new Intl.NumberFormat("pt-BR");

export function Inicio({ areas = [] }: { areas?: AreaCadastro[] }) {
  const lista = areas.filter((a) => a.total > 0 && NOMES_AREAS[a.categoria]).sort((a, b) => b.total - a.total);
  return (
    <div className="in in-b">
      <Topo />
      <main>
        <section className="in-b-hero">
          <div className="wrap in-b-grid">
            <div className="in-b-copy">
              <span className="in-eyebrow in-eyebrow-claro">Indústria · Produção · Logística · Manutenção</span>
              <h1 className="display">Profissionais da indústria perto da sua fábrica.</h1>
              <p>Ligamos empresas a quem trabalha no chão de fábrica, por região e função. Você é empresa ou candidato?</p>
              <div className="in-botoes">
                <Link className="btn btn-lg in-btn-empresa" href={EMPRESA}>Sou empresa <Seta /></Link>
                <Link className="btn btn-lg in-btn-candidato in-btn-candidato-claro" href={CANDIDATO}>Sou candidato <Seta /></Link>
              </div>
            </div>
            <div className="in-b-foto">
              <img src="/img/foto-tool.jpg" alt="Ferramenteiro trabalhando na bancada" />
            </div>
          </div>
        </section>

        <section className="in-b-lados">
          <div className="wrap">
            <span className="in-eyebrow">Como funciona</span>
            <h2 className="display">Dois lados, um caminho direto.</h2>
            <div className="in-b-colunas">
              <div className="in-b-col in-b-col-empresa">
                <h3>Empresas</h3>
                <ol>
                  <li><b>Busque pela função e pela região</b><span>Grátis, sem compromisso.</span></li>
                  <li><b>Compare os perfis</b><span>Experiência, qualificação e disponibilidade lado a lado.</span></li>
                  <li><b>Libere o contato e chame no WhatsApp</b><span>Os 2 primeiros são grátis. Depois, só paga o que liberar.</span></li>
                </ol>
                <Link className="btn btn-lg in-btn-empresa" href={EMPRESA}>Sou empresa <Seta /></Link>
              </div>
              <div className="in-b-col in-b-col-candidato">
                <h3>Candidatos</h3>
                <ol>
                  <li><b>Cadastro grátis</b><span>Função, experiência, cidade e disponibilidade. Leva 2 minutos.</span></li>
                  <li><b>As empresas da região te encontram</b><span>Seu telefone só aparece para empresa cadastrada.</span></li>
                </ol>
                <Link className="btn btn-lg in-btn-candidato" href={CANDIDATO}>Sou candidato <Seta /></Link>
              </div>
            </div>
          </div>
        </section>

        {lista.length > 0 && (
          <section className="in-b-areas">
            <div className="wrap">
              <span className="in-eyebrow">Especialidades</span>
              <h2 className="display">Quem está no cadastro hoje.</h2>
              <ul className="in-areas">
                {lista.map((a) => (
                  <li key={a.categoria}>
                    <span>{NOMES_AREAS[a.categoria]}</span>
                    <b>{numero.format(a.total)}</b>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <section className="in-b-confia">
          <div className="wrap">
            <span className="in-eyebrow">Por que confiar</span>
            <h2 className="display">Regras claras, dados reais.</h2>
            <div className="in-confia">
              {CONFIANCA.map((c) => (
                <div key={c.titulo}>
                  <b>{c.titulo}</b>
                  <span>{c.texto}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Rodape />
    </div>
  );
}
