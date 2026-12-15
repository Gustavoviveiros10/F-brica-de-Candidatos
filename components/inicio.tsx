import Link from "next/link";
import { Marca } from "@/components/marca";

// Página inicial: só apresenta a Fábrica e manda cada público pro seu lado.
// Empresa -> /empresas (página completa de quem contrata). Candidato -> /sou-profissional (cadastro).
export type LayoutInicio = "a" | "b" | "c";

const EMPRESA = "/empresas";
const CANDIDATO = "/sou-profissional";

function Seta() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function Topo({ escuro = false }: { escuro?: boolean }) {
  return (
    <header className={escuro ? "in-topo in-topo-escuro" : "in-topo"}>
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

function Botoes({ claro = false }: { claro?: boolean }) {
  return (
    <div className="in-botoes">
      <Link className="btn btn-lg in-btn-empresa" href={EMPRESA}>Sou empresa <Seta /></Link>
      <Link className={claro ? "btn btn-lg in-btn-candidato in-btn-candidato-claro" : "btn btn-lg in-btn-candidato"} href={CANDIDATO}>
        Sou candidato <Seta />
      </Link>
    </div>
  );
}

/* ---------------- A · Portas lado a lado ---------------- */
function LayoutA() {
  return (
    <div className="in in-a">
      <Topo />
      <main>
        <section className="wrap in-a-intro">
          <span className="in-eyebrow">Indústria · Produção · Logística · Manutenção</span>
          <h1 className="display">Quem contrata e quem quer trabalhar no chão de fábrica, no mesmo lugar.</h1>
          <p>Escolha o seu lado para começar.</p>
        </section>
        <section className="wrap in-a-portas" aria-label="Escolha seu perfil">
          <Link className="in-porta in-porta-empresa" href={EMPRESA}>
            <img src="/img/foto-maint.jpg" alt="Técnico de manutenção ajustando uma máquina" />
            <span className="in-porta-txt">
              <span className="in-porta-tag">Para empresas</span>
              <strong>Sou empresa</strong>
              <span>Encontre profissionais perto da sua fábrica. Pesquise e compare grátis.</span>
              <span className="in-porta-cta">Encontrar profissionais <Seta /></span>
            </span>
          </Link>
          <Link className="in-porta in-porta-candidato" href={CANDIDATO}>
            <img src="/img/foto-forklift.jpg" alt="Operador de empilhadeira no armazém" />
            <span className="in-porta-txt">
              <span className="in-porta-tag">Para candidatos</span>
              <strong>Sou candidato</strong>
              <span>Cadastro grátis em 2 minutos. As empresas da região te chamam no WhatsApp.</span>
              <span className="in-porta-cta">Fazer meu cadastro <Seta /></span>
            </span>
          </Link>
        </section>
      </main>
      <Rodape />
    </div>
  );
}

/* ---------------- B · Hero com dois caminhos (mais próximo do exemplo) ---------------- */
function LayoutB() {
  return (
    <div className="in in-b">
      <Topo escuro />
      <main>
        <section className="in-b-hero">
          <div className="wrap in-b-grid">
            <div className="in-b-copy">
              <span className="in-eyebrow in-eyebrow-claro">Indústria · Produção · Logística · Manutenção</span>
              <h1 className="display">Profissionais da indústria perto da sua fábrica.</h1>
              <p>Ligamos empresas a quem trabalha no chão de fábrica, por região e função. Você é empresa ou candidato?</p>
              <Botoes claro />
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

        <section className="in-b-confianca">
          <div className="wrap in-b-selos">
            <div><b>Perfis atualizados</b><span>Quem está disponível agora aparece primeiro.</span></div>
            <div><b>Contato protegido</b><span>O telefone só sai para empresa identificada.</span></div>
            <div><b>Dentro da LGPD</b><span>Cadastro com consentimento do candidato.</span></div>
          </div>
        </section>
      </main>
      <Rodape />
    </div>
  );
}

/* ---------------- C · Tela única centralizada ---------------- */
function LayoutC() {
  return (
    <div className="in in-c">
      <Topo escuro />
      <main className="in-c-main">
        <div className="in-c-fotos" aria-hidden="true">
          <img src="/img/foto-line.jpg" alt="" />
          <img src="/img/foto-weld.jpg" alt="" />
          <img src="/img/foto-truck.jpg" alt="" />
        </div>
        <section className="wrap in-c-centro">
          <span className="in-eyebrow in-eyebrow-claro">Talentos sob demanda</span>
          <h1 className="display">A ponte entre a indústria e quem faz ela funcionar.</h1>
          <p>Empresas encontram profissionais perto da fábrica. Profissionais são chamados no WhatsApp. Por onde você quer começar?</p>
          <div className="in-c-escolhas">
            <Link className="in-c-escolha in-c-escolha-empresa" href={EMPRESA}>
              <strong>Sou empresa</strong>
              <span>Quero encontrar profissionais</span>
              <Seta />
            </Link>
            <Link className="in-c-escolha in-c-escolha-candidato" href={CANDIDATO}>
              <strong>Sou candidato</strong>
              <span>Quero ser encontrado</span>
              <Seta />
            </Link>
          </div>
        </section>
      </main>
      <Rodape />
    </div>
  );
}

export function Inicio({ layout }: { layout: LayoutInicio }) {
  if (layout === "a") return <LayoutA />;
  if (layout === "c") return <LayoutC />;
  return <LayoutB />;
}
