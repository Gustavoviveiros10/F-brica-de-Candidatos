import Link from "next/link";
import { n, quando, type AoVivo, type Dashboard, type OrigemLinha } from "@/lib/admin";
import { reais } from "@/lib/formato";
import { Icon } from "@/lib/icons-component";
import { Vazio } from "@/components/admin/blocos";

// Dashboard do admin. Cores por público: azul = candidato, laranja = empresa, cinza-azulado = visitas.
// Paleta validada (contraste e daltonismo) no claro e no escuro: ver admin.css (--c-cand, --c-emp).

export type Estilo = "a" | "b" | "c";
type Cor = "vis" | "cand" | "emp";

export type DadosDashboard = {
  d: Dashboard;
  origens: OrigemLinha[];
  vivo: AoVivo[];
  periodo: { chave: string; de: string; ate: string; hoje: string };
  base: string; // rota da página (para os links de período)
};

const PERIODOS = [
  ["hoje", "Hoje"],
  ["7", "7 dias"],
  ["30", "30 dias"],
  ["90", "90 dias"],
] as const;

const rot = (iso: string) => iso.slice(8, 10) + "/" + iso.slice(5, 7);
const br = (iso: string) => iso.slice(8, 10) + "/" + iso.slice(5, 7) + "/" + iso.slice(0, 4);
const pct1 = (a: number, b: number) => (b ? (Math.round((a / b) * 1000) / 10).toLocaleString("pt-BR") + "%" : "—");
const compacto = (v: number) => (v >= 10000 ? `${Math.round(v / 1000)} mil` : n(v));

function Variacao({ agora, antes }: { agora: number; antes: number }) {
  if (!antes) return <span className="adm-var neutro">{agora ? "1º período com dados" : "sem dados ainda"}</span>;
  const v = Math.round(((agora - antes) / antes) * 100);
  return (
    <span className={`adm-var ${v < 0 ? "neg" : "pos"}`} title="Comparado ao período anterior de mesmo tamanho">
      {v < 0 ? "▼" : "▲"} {Math.abs(v)}%
    </span>
  );
}

// ---------- Peças ----------

function Sparkline({ valores, cor }: { valores: number[]; cor: Cor }) {
  if (valores.length < 2 || !valores.some((v) => v > 0)) return null;
  const max = Math.max(...valores);
  const pts = valores.map((v, i) => `${(i / (valores.length - 1)) * 100},${30 - (v / max) * 27}`);
  return (
    <svg className={`adm-spark c-${cor}`} viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
      <polygon points={`0,30 ${pts.join(" ")} 100,30`} />
      <polyline points={pts.join(" ")} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function Kpi(p: { cor: Cor; icone: string; rotulo: string; valor: string; href: string; serie?: number[]; variacao?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <Link className={`adm-k adm-k-${p.cor}`} href={p.href}>
      <div className="adm-k-top">
        <span className="adm-k-ic">
          <Icon name={p.icone} />
        </span>
        <span className="adm-k-l">{p.rotulo}</span>
      </div>
      <div className="adm-k-vrow">
        <span className="adm-k-v num">{p.valor}</span>
        {p.variacao}
      </div>
      {p.serie && <Sparkline valores={p.serie} cor={p.cor} />}
      {p.children && <div className="adm-k-s">{p.children}</div>}
    </Link>
  );
}

function Painel({ titulo, sub, cor, acao, children, className, id }: { titulo: string; sub?: string; cor?: Cor; acao?: React.ReactNode; children: React.ReactNode; className?: string; id?: string }) {
  return (
    <section className={`adm-p${className ? " " + className : ""}`} id={id}>
      <header className="adm-p-h">
        <h2>
          {cor && <i className={`adm-ponto c-${cor}`} aria-hidden="true" />}
          {titulo}
        </h2>
        {acao ?? (sub && <span className="adm-p-sub">{sub}</span>)}
      </header>
      <div className="adm-p-b">{children}</div>
    </section>
  );
}

// Visitas e cadastros em dois gráficos empilhados (mesmo eixo de dias, cada um com sua escala).
function GraficoEntradas({ dias }: { dias: Dashboard["dias"] }) {
  const maxV = Math.max(1, ...dias.map((d) => d.visitas));
  const maxC = Math.max(1, ...dias.map((d) => d.candidatos + d.empresas));
  const totV = dias.reduce((t, d) => t + d.visitas, 0);
  const totC = dias.reduce((t, d) => t + d.candidatos, 0);
  const totE = dias.reduce((t, d) => t + d.empresas, 0);
  const pts = dias.map((d, i) => `${dias.length > 1 ? (i / (dias.length - 1)) * 100 : 50},${40 - (d.visitas / maxV) * 37}`);
  const meio = dias[Math.floor((dias.length - 1) / 2)];
  const dica = (d: Dashboard["dias"][number]) =>
    `${rot(d.dia)}\n${n(d.visitas)} visitas\n${n(d.candidatos)} candidatos\n${n(d.empresas)} ${d.empresas === 1 ? "empresa" : "empresas"}`;

  return (
    <div className="adm-graf">
      <div className="adm-graf-l">
        <span>
          <b className="num">{n(totV)}</b> visitas
        </span>
        <span className="adm-graf-max num">máx. {n(maxV)}/dia</span>
      </div>
      <div className="adm-graf-area">
        {dias.length > 1 && (
          <svg viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
            <polygon points={`0,40 ${pts.join(" ")} 100,40`} />
            <polyline points={pts.join(" ")} vectorEffect="non-scaling-stroke" />
          </svg>
        )}
        <div className="adm-graf-hit">
          {dias.map((d) => (
            <span key={d.dia} title={dica(d)} />
          ))}
        </div>
      </div>

      <div className="adm-graf-l">
        <span className="adm-leg">
          <span>
            <i className="c-cand" />
            Candidatos <b className="num">{n(totC)}</b>
          </span>
          <span>
            <i className="c-emp" />
            Empresas <b className="num">{n(totE)}</b>
          </span>
        </span>
        <span className="adm-graf-max num">máx. {n(maxC)}/dia</span>
      </div>
      <div className="adm-colunas" role="img" aria-label={`${totC} candidatos e ${totE} empresas cadastrados no período`}>
        {dias.map((d, i) => (
          <div key={d.dia} className="adm-col" title={dica(d)} style={{ animationDelay: `${Math.min(i, 60) * 10}ms` }}>
            <span className="adm-col-pilha" style={{ height: `${((d.candidatos + d.empresas) / maxC) * 100}%` }}>
              {d.empresas > 0 && <i className="c-emp" style={{ flexGrow: d.empresas, minHeight: 4 }} />}
              {d.candidatos > 0 && <i className="c-cand" style={{ flexGrow: d.candidatos }} />}
            </span>
          </div>
        ))}
      </div>
      <div className="adm-eixo">
        <span>{dias[0] && rot(dias[0].dia)}</span>
        <span>{dias.length > 2 && meio && rot(meio.dia)}</span>
        <span>{dias.length > 1 && rot(dias[dias.length - 1].dia)}</span>
      </div>
    </div>
  );
}

function Funil({ cor, etapas, nota }: { cor: Cor; etapas: [string, number][]; nota?: string }) {
  const max = Math.max(1, etapas[0]?.[1] ?? 0, ...etapas.map(([, v]) => v));
  const fim = etapas[etapas.length - 1]?.[1] ?? 0;
  return (
    <div className="adm-funil">
      {etapas.map(([rotulo, v], i) => {
        const antes = i > 0 ? etapas[i - 1][1] : 0;
        return (
          <div key={rotulo}>
            {i > 0 && (
              <div className="adm-funil-conv">
                <span>{antes ? `${Math.round((v / antes) * 100)}% seguiram` : "—"}</span>
              </div>
            )}
            <div className="adm-funil-l">
              <span className="adm-funil-r">{rotulo}</span>
              <div className="adm-funil-b">
                <i className={`c-${cor}`} style={{ width: `${Math.max((v / max) * 100, v ? 1.5 : 0)}%` }} />
              </div>
              <b className="num">{n(v)}</b>
            </div>
          </div>
        );
      })}
      <p className="adm-funil-total">
        Do começo ao fim: <b className="num">{pct1(fim, etapas[0]?.[1] ?? 0)}</b>
      </p>
      {nota && <p className="adm-nota">{nota}</p>}
    </div>
  );
}

const TIPO_VIVO: Record<AoVivo["tipo"], { rotulo: string; classe: string; icone: string }> = {
  candidato: { rotulo: "Candidato", classe: "c-cand", icone: "user" },
  empresa: { rotulo: "Empresa", classe: "c-emp", icone: "building" },
  liberacao: { rotulo: "Liberação", classe: "c-emp", icone: "unlock" },
  compra: { rotulo: "Compra", classe: "c-ok", icone: "receipt" },
};

function AoVivoLista({ itens }: { itens: AoVivo[] }) {
  if (!itens.length) return <Vazio titulo="Ninguém entrou ainda" />;
  return (
    <ol className="adm-vivo">
      {itens.map((e, i) => {
        const t = TIPO_VIVO[e.tipo];
        const corpo = (
          <>
            <span className={`adm-vivo-ic ${t.classe}`} title={t.rotulo}>
              <Icon name={t.icone} />
            </span>
            <span className="adm-vivo-t">{e.titulo}</span>
            <span className="adm-vivo-s">
              {t.rotulo} · {quando(e.em)}
              {e.detalhe && ` · ${e.detalhe}`}
            </span>
          </>
        );
        return <li key={i}>{e.empresa_id ? <Link href={`/admin/empresas?id=${e.empresa_id}`}>{corpo}</Link> : <div>{corpo}</div>}</li>;
      })}
    </ol>
  );
}

function TabelaOrigens({ linhas, mostrarEntrada = true }: { linhas: OrigemLinha[]; mostrarEntrada?: boolean }) {
  if (!linhas.length) return <Vazio titulo="Sem visitas registradas no período" texto="O rastreio conta a partir do dia em que foi ao ar." />;
  const maxCad = Math.max(1, ...linhas.map((l) => l.cadastros));
  return (
    <div className="adm-rola">
      <table className="adm-t">
        <thead>
          <tr>
            <th>Origem</th>
            {mostrarEntrada && <th>Entrada</th>}
            <th className="n">Visitas</th>
            <th>Cadastros</th>
            <th className="n">Conversão</th>
          </tr>
        </thead>
        <tbody>
          {linhas.map((l) => {
            const cor = l.entrada === "candidato" ? "cand" : "emp";
            return (
              <tr key={`${l.origem}|${l.campanha}|${l.entrada}`}>
                <td>
                  <b>{l.origem}</b>
                  {l.campanha && <span className="adm-camp">{l.campanha}</span>}
                </td>
                {mostrarEntrada && (
                  <td>
                    <span className={`adm-tag-p c-${cor}`}>{l.entrada === "candidato" ? "Candidato" : "Empresa"}</span>
                  </td>
                )}
                <td className="n num">{n(l.visitas)}</td>
                <td>
                  <span className="adm-barra-cel">
                    <i className={`c-${cor}`} style={{ width: `${(l.cadastros / maxCad) * 100}%` }} />
                    <b className="num">{n(l.cadastros)}</b>
                  </span>
                </td>
                <td className="n num">{l.visitas ? pct1(l.cadastros, l.visitas) : "—"}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// Lista com barra horizontal: nome, barra, número (e um segundo número opcional à direita).
function ListaBarras({ itens, cor, extra }: { itens: { nome: string; v: number; extra?: React.ReactNode }[]; cor: Cor; extra?: string }) {
  if (!itens.length) return <Vazio titulo="Nada no período" />;
  const max = Math.max(1, ...itens.map((i) => i.v));
  return (
    <div className="adm-lb">
      {extra && (
        <div className="adm-lb-h">
          <span />
          <span>{extra}</span>
        </div>
      )}
      {itens.map((i) => (
        <div className="adm-lb-l" key={i.nome}>
          <div>
            <span className="adm-lb-n">{i.nome}</span>
            <span className="adm-lb-b">
              <i className={`c-${cor}`} style={{ width: `${(i.v / max) * 100}%` }} />
            </span>
          </div>
          <b className="num">{n(i.v)}</b>
          {i.extra !== undefined && <span className="adm-lb-x num">{i.extra}</span>}
        </div>
      ))}
    </div>
  );
}

function Aparelho({ d }: { d: Dashboard }) {
  const tot = d.dispositivo.celular + d.dispositivo.computador;
  const cel = tot ? d.dispositivo.celular / tot : 0;
  const C = 2 * Math.PI * 15.9155;
  const maxH = (k: "candidato" | "empresa") => Math.max(1, ...d.horas.map((h) => h[k]));
  const pico = (k: "candidato" | "empresa") => {
    const h = [...d.horas].sort((a, b) => b[k] - a[k])[0];
    return h && h[k] ? `${h.hora}h` : "—";
  };
  const porHora = (k: "candidato" | "empresa") => Array.from({ length: 24 }, (_, h) => d.horas.find((x) => x.hora === h)?.[k] ?? 0);
  return (
    <div className="adm-ap">
      <div className="adm-donut">
        <svg viewBox="0 0 42 42" aria-hidden="true">
          <circle className="trilho" cx="21" cy="21" r="15.9155" />
          {tot > 0 && <circle className="cel" cx="21" cy="21" r="15.9155" strokeDasharray={`${cel * C} ${C}`} />}
        </svg>
        <div>
          <b className="num">{tot ? `${Math.round(cel * 100)}%` : "—"}</b>
          <span>no celular</span>
        </div>
      </div>
      <div className="adm-horas">
        {(["candidato", "empresa"] as const).map((k) => (
          <div key={k}>
            <div className="adm-horas-h">
              <span>{k === "candidato" ? "Candidatos" : "Empresas"}</span>
              <span>
                pico <b className="num">{pico(k)}</b>
              </span>
            </div>
            <div className="adm-horas-b">
              {porHora(k).map((v, h) => (
                <i key={h} className={`c-${k === "candidato" ? "cand" : "emp"}`} style={{ height: `${Math.max((v / maxH(k)) * 100, 4)}%`, opacity: v ? 1 : 0.18 }} title={`${h}h: ${n(v)} visitas`} />
              ))}
            </div>
          </div>
        ))}
        <div className="adm-eixo">
          <span>0h</span>
          <span>12h</span>
          <span>23h</span>
        </div>
      </div>
    </div>
  );
}

// ---------- Cabeçalho com período ----------

function Periodo({ periodo, base }: { periodo: DadosDashboard["periodo"]; base: string }) {
  return (
    <div className="adm-per">
      <nav className="adm-seg" aria-label="Período">
        {PERIODOS.map(([chave, rotulo]) => (
          <Link key={chave} href={`${base}?p=${chave}`} aria-current={periodo.chave === chave ? "true" : undefined}>
            {rotulo}
          </Link>
        ))}
      </nav>
      <form className="adm-datas" action={base}>
        <input type="hidden" name="p" value="custom" />
        <input type="date" name="de" defaultValue={periodo.de} max={periodo.ate} required aria-label="De" />
        <span aria-hidden="true">→</span>
        <input type="date" name="ate" defaultValue={periodo.ate} max={periodo.hoje} aria-label="Até" />
        <button className={periodo.chave === "custom" ? "on" : ""}>Aplicar</button>
      </form>
    </div>
  );
}

// ---------- Montagem ----------

export function PainelDashboard({ dados, estilo }: { dados: DadosDashboard; estilo: Estilo }) {
  const { d, origens, vivo, periodo, base } = dados;
  const k = d.kpis;
  const importados = Math.max(0, k.candidatos_novos - k.candidatos_formulario);
  const textoPeriodo = periodo.de === periodo.ate ? br(periodo.de) : `${br(periodo.de)} a ${br(periodo.ate)}`;
  const serie = (c: "visitas" | "candidatos" | "empresas") => d.dias.map((x) => x[c]);

  const kVis = (
    <Kpi cor="vis" icone="eye" rotulo="Visitas" valor={compacto(k.visitas)} href="#origens" serie={serie("visitas")} variacao={<Variacao agora={k.visitas} antes={k.visitas_antes} />} />
  );
  const kCand = (
    <Kpi cor="cand" icone="users" rotulo="Novos candidatos" valor={n(k.candidatos_novos)} href="/admin/candidatos" serie={serie("candidatos")} variacao={<Variacao agora={k.candidatos_novos} antes={k.candidatos_novos_antes} />}>
      {n(k.candidatos_formulario)} pelo formulário{importados ? ` · ${n(importados)} importados` : ""}
    </Kpi>
  );
  const kAtivos = (
    <Kpi cor="cand" icone="bolt" rotulo="Candidatos ativos" valor={compacto(k.candidatos_ativos)} href="/admin/candidatos">
      cadastro nos últimos 150 dias
    </Kpi>
  );
  const kEmp = (
    <Kpi cor="emp" icone="building" rotulo="Novas empresas" valor={n(k.empresas_novas)} href="/admin/empresas" serie={serie("empresas")} variacao={<Variacao agora={k.empresas_novas} antes={k.empresas_novas_antes} />} />
  );
  const kLib = (
    <Kpi cor="emp" icone="unlock" rotulo="Empresas que liberaram" valor={n(k.empresas_liberaram)} href="/admin/liberacoes">
      {n(k.liberacoes)} {k.liberacoes === 1 ? "contato liberado" : "contatos liberados"}
    </Kpi>
  );
  const kRec = (
    <Kpi cor="emp" icone="receipt" rotulo="Receita" valor={reais(k.receita)} href="/admin/financeiro" variacao={<Variacao agora={k.receita} antes={k.receita_antes} />}>
      {k.compras ? `${n(k.compras)} ${k.compras === 1 ? "compra" : "compras"} · ticket ${reais(Math.round(k.receita / k.compras))}` : "nenhuma compra no período"}
    </Kpi>
  );

  const funilCand = (
    <Funil
      cor="cand"
      etapas={[
        ["Visitou a página", d.funil_candidato[0]],
        ["Começou o formulário", d.funil_candidato[1]],
        ["Enviou o cadastro", d.funil_candidato[2]],
        ["Anexou currículo", d.funil_candidato[3]],
      ]}
    />
  );
  const funilEmp = (
    <Funil
      cor="emp"
      etapas={[
        ["Visitou o site", d.funil_empresa[0]],
        ['Clicou "Sou empresa"', d.funil_empresa[1]],
        ["Criou conta", d.funil_empresa[2]],
        ["Fez a 1ª busca", d.funil_empresa[3]],
        ["Liberou 1º contato", d.funil_empresa[4]],
        ["Comprou créditos", d.funil_empresa[5]],
      ]}
      nota="Da conta em diante: empresas criadas no período e o que já fizeram até hoje."
    />
  );
  const funcoes = <ListaBarras cor="cand" extra="buscas" itens={d.funcoes.map((f) => ({ nome: f.nome, v: f.novos, extra: n(f.buscas) }))} />;
  const procuradas = (
    <ListaBarras
      cor="emp"
      extra="ativos"
      itens={d.funcoes_procuradas.map((f) => ({
        nome: f.nome,
        v: f.buscas,
        extra: <span className={f.ativos < f.buscas * 5 ? "adm-falta" : undefined} title={f.ativos < f.buscas * 5 ? "Pouca gente para a procura: vale captar" : undefined}>{n(f.ativos)}</span>,
      }))}
    />
  );
  const cidades = <ListaBarras cor="cand" itens={d.cidades.map((c) => ({ nome: c.cidade, v: c.novos }))} />;
  const grafico = (
    <Painel titulo="Entradas por dia" sub={textoPeriodo}>
      <GraficoEntradas dias={d.dias} />
    </Painel>
  );
  const aoVivo = (
    <Painel titulo="Ao vivo" sub="últimas entradas" className="adm-p-vivo">
      <AoVivoLista itens={vivo} />
    </Painel>
  );
  const topo = (
    <div className="adm-topo">
      <div>
        <h1>Dashboard</h1>
        <p>Quem está entrando na Fábrica, por onde e até onde vai.</p>
      </div>
      <Periodo periodo={periodo} base={base} />
    </div>
  );
  const legendaPublico = (
    <div className="adm-publicos" aria-hidden="true">
      <span>
        <i className="c-cand" /> Candidato
      </span>
      <span>
        <i className="c-emp" /> Empresa
      </span>
    </div>
  );

  if (estilo === "c") {
    const origCand = origens.filter((o) => o.entrada === "candidato");
    const origEmp = origens.filter((o) => o.entrada === "empresa");
    return (
      <div className="adm-dash est-c">
        {topo}
        <div className="adm-geral">
          <div className="adm-kpis adm-kpis-2">
            {kVis}
            {kRec}
          </div>
          {grafico}
        </div>
        <div className="adm-lados">
          <div className="adm-lado lado-cand">
            <div className="adm-lado-h">
              <Icon name="users" />
              <h2>Candidatos</h2>
            </div>
            <div className="adm-kpis adm-kpis-2">
              {kCand}
              {kAtivos}
            </div>
            <Painel titulo="Funil do candidato" cor="cand" sub="pessoas únicas">
              {funilCand}
            </Painel>
            <Painel titulo="De onde vêm" cor="cand" sub="origem / campanha" id="origens">
              <TabelaOrigens linhas={origCand} mostrarEntrada={false} />
            </Painel>
            <Painel titulo="Novos por função" cor="cand" sub="novos · buscas">
              {funcoes}
            </Painel>
            <Painel titulo="Cidades dos novos" cor="cand">
              {cidades}
            </Painel>
          </div>
          <div className="adm-lado lado-emp">
            <div className="adm-lado-h">
              <Icon name="building" />
              <h2>Empresas</h2>
            </div>
            <div className="adm-kpis adm-kpis-2">
              {kEmp}
              {kLib}
            </div>
            <Painel titulo="Funil da empresa" cor="emp" sub="pessoas únicas">
              {funilEmp}
            </Painel>
            <Painel titulo="De onde vêm" cor="emp" sub="origem / campanha">
              <TabelaOrigens linhas={origEmp} mostrarEntrada={false} />
            </Painel>
            <Painel titulo="Mais buscadas" cor="emp" acao={<Link className="adm-p-link" href="/admin/demanda">Demanda</Link>}>
              {procuradas}
            </Painel>
            {aoVivo}
          </div>
        </div>
        <Painel titulo="Aparelho e horário" sub="visitas">
          <Aparelho d={d} />
        </Painel>
      </div>
    );
  }

  return (
    <div className={`adm-dash est-${estilo}`}>
      <div className="adm-hero">
        {topo}
        {legendaPublico}
        <div className="adm-kpis adm-kpis-6">
          {kVis}
          {kCand}
          {kAtivos}
          {kEmp}
          {kLib}
          {kRec}
        </div>
      </div>
      <div className="adm-g adm-g-21">
        {grafico}
        {aoVivo}
      </div>
      <div className="adm-g adm-g-11">
        <Painel titulo="Funil do candidato" cor="cand" sub="pessoas únicas">
          {funilCand}
        </Painel>
        <Painel titulo="Funil da empresa" cor="emp" sub="pessoas únicas">
          {funilEmp}
        </Painel>
      </div>
      <div className="adm-g adm-g-21">
        <Painel titulo="De onde vem cada entrada" sub="origem / campanha (UTM)" id="origens">
          <TabelaOrigens linhas={origens} />
        </Painel>
        <Painel titulo="Aparelho e horário" sub="visitas">
          <Aparelho d={d} />
        </Painel>
      </div>
      <div className="adm-g adm-g-3">
        <Painel titulo="Novos por função" cor="cand" sub="novos · buscas">
          {funcoes}
        </Painel>
        <Painel titulo="Mais buscadas" cor="emp" acao={<Link className="adm-p-link" href="/admin/demanda">Demanda</Link>}>
          {procuradas}
        </Painel>
        <Painel titulo="Cidades dos novos" cor="cand">
          {cidades}
        </Painel>
      </div>
    </div>
  );
}
