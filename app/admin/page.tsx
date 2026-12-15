import Link from "next/link";
import { supabaseServer } from "@/lib/supabase/server";
import { n, type AoVivo, type Dashboard, type OrigemLinha } from "@/lib/admin";
import { CabecalhoPagina } from "@/components/cabecalho-pagina";
import { AoVivoLista, EntradasPorDia, Funil, Kpi, TabelaOrigens } from "@/components/admin/dashboard";
import { Vazio } from "@/components/admin/blocos";
import { reais } from "@/lib/formato";

type Params = { p?: string; de?: string; ate?: string };

const PERIODOS = [
  ["hoje", "Hoje", 1],
  ["7", "7 dias", 7],
  ["30", "30 dias", 30],
  ["90", "90 dias", 90],
] as const;

const DATA = /^\d{4}-\d{2}-\d{2}$/;
const hojeSP = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
const menosDias = (iso: string, d: number) => new Date(Date.parse(iso + "T12:00:00Z") - d * 86400000).toISOString().slice(0, 10);
const br = (iso: string) => iso.slice(8, 10) + "/" + iso.slice(5, 7) + "/" + iso.slice(0, 4);
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 10 : 0);

function periodo(p: Params) {
  const hoje = hojeSP();
  if (p.p === "custom" && p.de && DATA.test(p.de)) {
    const ate = p.ate && DATA.test(p.ate) && p.ate >= p.de ? p.ate : hoje;
    return { chave: "custom", de: p.de, ate: ate > hoje ? hoje : ate };
  }
  const achado = PERIODOS.find(([k]) => k === p.p) ?? PERIODOS[2];
  return { chave: achado[0] as string, de: menosDias(hoje, achado[2] - 1), ate: hoje };
}

// Variação contra o período anterior de mesmo tamanho.
function Variacao({ agora, antes, sufixo = "vs. período anterior" }: { agora: number; antes: number; sufixo?: string }) {
  if (!antes) return <>{agora ? "primeiro período com dados" : "sem dados ainda"}</>;
  const v = Math.round(((agora - antes) / antes) * 100);
  return (
    <>
      <span className={`adm-delta${v < 0 ? " neg" : ""}`}>
        {v < 0 ? "▼" : "▲"} {Math.abs(v)}%
      </span>{" "}
      {sufixo}
    </>
  );
}

// Dashboard "Cockpit": tudo numa tela, separado por tipo de entrada (azul = candidato, laranja = empresa).
export default async function AdminDashboard({ searchParams }: { searchParams: Promise<Params> }) {
  const per = periodo(await searchParams);
  const supabase = await supabaseServer();
  const [dash, origens, vivo] = await Promise.all([
    supabase.rpc("admin_dashboard", { p_de: per.de, p_ate: per.ate }),
    supabase.rpc("admin_dashboard_origens", { p_de: per.de, p_ate: per.ate }),
    supabase.rpc("admin_ao_vivo", { p_limite: 8 }),
  ]);
  if (dash.error) throw new Error(dash.error.message);
  const d = dash.data as Dashboard;
  const k = d.kpis;
  const listaOrigens = (origens.data ?? []) as OrigemLinha[];
  const importados = Math.max(0, k.candidatos_novos - k.candidatos_formulario);
  const totalDisp = d.dispositivo.celular + d.dispositivo.computador;
  const pico = (campo: "candidato" | "empresa") => {
    const h = [...d.horas].sort((a, b) => b[campo] - a[campo])[0];
    return h && h[campo] ? `${h.hora}h às ${h.hora + 1}h` : "—";
  };
  const textoPeriodo = per.de === per.ate ? br(per.de) : `${br(per.de)} a ${br(per.ate)}`;

  return (
    <>
      <CabecalhoPagina
        titulo="Dashboard"
        texto="Quem está entrando na Fábrica, por onde e até onde vai. Azul é candidato, laranja é empresa."
      />

      <div className="adm-busca adm-periodo">
        <nav className="adm-chips" aria-label="Período">
          {PERIODOS.map(([chave, rotulo]) => (
            <Link key={chave} href={`/admin?p=${chave}`} aria-current={per.chave === chave ? "true" : undefined}>
              {rotulo}
            </Link>
          ))}
        </nav>
        <form className="adm-datas" action="/admin">
          <input type="hidden" name="p" value="custom" />
          <label>
            <span className="small muted">De</span>
            <input className="input" type="date" name="de" defaultValue={per.de} max={per.ate} required />
          </label>
          <label>
            <span className="small muted">Até</span>
            <input className="input" type="date" name="ate" defaultValue={per.ate} max={hojeSP()} />
          </label>
          <button className={`btn ${per.chave === "custom" ? "btn-primary" : "btn-ghost"}`}>Aplicar</button>
        </form>
      </div>

      <div className="kpis adm-dash-kpis">
        <Kpi cor="vis" rotulo="Visitas" valor={n(k.visitas)} href="#origens">
          <Variacao agora={k.visitas} antes={k.visitas_antes} />
        </Kpi>
        <Kpi cor="cand" rotulo="Novos candidatos" valor={n(k.candidatos_novos)} href="/admin/candidatos">
          {n(k.candidatos_formulario)} pelo formulário{importados ? ` · ${n(importados)} importados` : ""}
          {k.candidatos_recadastro ? ` · ${n(k.candidatos_recadastro)} recadastros` : ""}
        </Kpi>
        <Kpi cor="cand" rotulo="Candidatos ativos" valor={n(k.candidatos_ativos)} href="/admin/candidatos">
          cadastro nos últimos 150 dias
        </Kpi>
        <Kpi cor="emp" rotulo="Novas empresas" valor={n(k.empresas_novas)} href="/admin/empresas">
          <Variacao agora={k.empresas_novas} antes={k.empresas_novas_antes} />
        </Kpi>
        <Kpi cor="emp" rotulo="Empresas que liberaram" valor={n(k.empresas_liberaram)} href="/admin/liberacoes">
          {n(k.liberacoes)} {k.liberacoes === 1 ? "contato liberado" : "contatos liberados"}
        </Kpi>
        <Kpi cor="emp" rotulo="Receita" valor={reais(k.receita)} href="/admin/financeiro">
          {k.compras ? `${n(k.compras)} ${k.compras === 1 ? "compra" : "compras"} · ticket ${reais(Math.round(k.receita / k.compras))}` : "nenhuma compra no período"}
        </Kpi>
      </div>

      <div className="adm-dash-duas">
        <EntradasPorDia dias={d.dias} periodo={textoPeriodo} />
        <AoVivoLista itens={(vivo.data ?? []) as AoVivo[]} />
      </div>

      <div className="vg-duas">
        <Funil
          titulo="Funil do candidato"
          cor="cand"
          etapas={[
            ["Visitou /sou-profissional", d.funil_candidato[0]],
            ["Começou o formulário", d.funil_candidato[1]],
            ["Enviou o cadastro", d.funil_candidato[2]],
            ["Anexou currículo", d.funil_candidato[3]],
          ]}
        />
        <Funil
          titulo="Funil da empresa"
          cor="emp"
          etapas={[
            ["Visitou o site", d.funil_empresa[0]],
            ['Clicou em "Sou empresa"', d.funil_empresa[1]],
            ["Criou conta", d.funil_empresa[2]],
            ["Fez a 1ª busca", d.funil_empresa[3]],
            ["Liberou o 1º contato", d.funil_empresa[4]],
            ["Comprou créditos", d.funil_empresa[5]],
          ]}
          nota="Das etapas de conta em diante: empresas criadas no período, com o que já fizeram até hoje."
        />
      </div>

      <div className="adm-dash-duas" id="origens">
        <div className="panel">
          <div className="panel-h">
            <h2>De onde vem cada entrada</h2>
            <span className="small muted">origem / campanha (UTM)</span>
          </div>
          <div className="panel-b">
            {listaOrigens.length ? (
              <TabelaOrigens linhas={listaOrigens} />
            ) : (
              <Vazio titulo="Sem visitas registradas no período" texto="O rastreio começa a contar a partir do dia em que foi ao ar." />
            )}
          </div>
        </div>
        <div className="panel">
          <div className="panel-h">
            <h2>Novos por função</h2>
            <span className="small muted">x buscas das empresas</span>
          </div>
          <div className="panel-b">
            {d.funcoes.length ? (
              <table className="t adm-dash-t">
                <thead>
                  <tr>
                    <th>Função</th>
                    <th className="n">Novos</th>
                    <th className="n">Buscas</th>
                  </tr>
                </thead>
                <tbody>
                  {d.funcoes.map((f) => (
                    <tr key={f.nome}>
                      <td>{f.nome}</td>
                      <td className="n">{n(f.novos)}</td>
                      <td className="n">{n(f.buscas)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <Vazio titulo="Nenhum candidato novo no período" />
            )}
          </div>
        </div>
      </div>

      <div className="adm-dash-tres">
        <div className="panel">
          <div className="panel-h">
            <h2>Mais buscadas</h2>
            <Link className="small" href="/admin/demanda">
              Demanda
            </Link>
          </div>
          <div className="panel-b">
            {d.funcoes_procuradas.length ? (
              <table className="t adm-dash-t">
                <thead>
                  <tr>
                    <th>Função</th>
                    <th className="n">Buscas</th>
                    <th className="n">Ativos</th>
                  </tr>
                </thead>
                <tbody>
                  {d.funcoes_procuradas.map((f) => (
                    <tr key={f.nome}>
                      <td>{f.nome}</td>
                      <td className="n">{n(f.buscas)}</td>
                      <td className={`n${f.ativos < f.buscas * 5 ? " adm-zero" : ""}`} title={f.ativos < f.buscas * 5 ? "Pouca gente para a procura: vale captar" : undefined}>
                        {n(f.ativos)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <Vazio titulo="Nenhuma busca por função no período" />
            )}
          </div>
        </div>
        <div className="panel">
          <div className="panel-h">
            <h2>Cidades dos novos</h2>
          </div>
          <div className="panel-b">
            {d.cidades.length ? (
              <table className="t adm-dash-t">
                <tbody>
                  {d.cidades.map((c) => (
                    <tr key={c.cidade}>
                      <td>{c.cidade}</td>
                      <td className="n">{n(c.novos)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <Vazio titulo="Nenhum candidato novo no período" />
            )}
          </div>
        </div>
        <div className="panel">
          <div className="panel-h">
            <h2>Aparelho e horário</h2>
          </div>
          <div className="panel-b adm-funil">
            {[
              ["Celular", pct(d.dispositivo.celular, totalDisp), `${pct(d.dispositivo.celular, totalDisp)}%`, "cand"],
              ["Computador", pct(d.dispositivo.computador, totalDisp), `${pct(d.dispositivo.computador, totalDisp)}%`, "cand"],
            ].map(([rot, w, txt, cor]) => (
              <div className="adm-funil-l" key={rot}>
                <span>{rot}</span>
                <div className="adm-funil-b">
                  <i className={`c-${cor}`} style={{ width: `${w}%` }} />
                </div>
                <b className="num">{totalDisp ? txt : "—"}</b>
              </div>
            ))}
            <div className="adm-funil-l">
              <span>Pico candidatos</span>
              <span />
              <b className="num">{pico("candidato")}</b>
            </div>
            <div className="adm-funil-l">
              <span>Pico empresas</span>
              <span />
              <b className="num">{pico("empresa")}</b>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
