import Link from "next/link";
import { n, quando, type AoVivo, type Dashboard, type OrigemLinha } from "@/lib/admin";
import { Vazio } from "@/components/admin/blocos";

type Cor = "vis" | "cand" | "emp";

export function Kpi({ cor, rotulo, valor, href, children }: { cor: Cor; rotulo: string; valor: string; href: string; children: React.ReactNode }) {
  return (
    <Link className={`kpi vg-kpi adm-kpi adm-kpi-${cor}`} href={href}>
      <div className="l">{rotulo}</div>
      <div className="v num">{valor}</div>
      <div className="s">{children}</div>
    </Link>
  );
}

const rot = (iso: string) => iso.slice(8, 10) + "/" + iso.slice(5, 7);

// Barras empilhadas por dia. Visitas ficam numa escala própria (atrás, mais claras),
// porque costumam ser bem maiores que os cadastros.
export function EntradasPorDia({ dias, periodo }: { dias: Dashboard["dias"]; periodo: string }) {
  const maxCad = Math.max(1, ...dias.map((d) => d.candidatos + d.empresas));
  const maxVis = Math.max(1, ...dias.map((d) => d.visitas));
  const tot = dias.reduce((t, d) => ({ v: t.v + d.visitas, c: t.c + d.candidatos, e: t.e + d.empresas }), { v: 0, c: 0, e: 0 });
  return (
    <div className="panel">
      <div className="panel-h">
        <h2>Entradas por dia</h2>
        <span className="small muted">{periodo}</span>
      </div>
      <div className="panel-b">
        <div className="adm-ent" role="img" aria-label={`${tot.v} visitas, ${tot.c} candidatos e ${tot.e} empresas no período`}>
          {dias.map((d, i) => (
            <div
              key={d.dia}
              className="adm-ent-dia"
              title={`${rot(d.dia)}: ${n(d.visitas)} visitas · ${n(d.candidatos)} candidatos · ${n(d.empresas)} empresas`}
              style={{ animationDelay: `${Math.min(i, 60) * 12}ms` }}
            >
              <i className="c-vis" style={{ height: `${(d.visitas / maxVis) * 100}%` }} />
              <span className="pilha" style={{ height: `${((d.candidatos + d.empresas) / maxCad) * 100}%` }}>
                {d.empresas > 0 && <i className="c-emp" style={{ flexGrow: d.empresas, minHeight: 4 }} />}
                {d.candidatos > 0 && <i className="c-cand" style={{ flexGrow: d.candidatos }} />}
              </span>
            </div>
          ))}
        </div>
        <div className="adm-dias-eixo">
          <span>{dias[0] && rot(dias[0].dia)}</span>
          <span>{dias.length > 1 && rot(dias[dias.length - 1].dia)}</span>
        </div>
        <div className="adm-leg">
          <span>
            <i className="c-vis" />
            Visitas ({n(tot.v)})
          </span>
          <span>
            <i className="c-cand" />
            Candidatos ({n(tot.c)})
          </span>
          <span>
            <i className="c-emp" />
            Empresas ({n(tot.e)})
          </span>
        </div>
      </div>
    </div>
  );
}

const TIPO_VIVO: Record<AoVivo["tipo"], { rotulo: string; classe: string }> = {
  candidato: { rotulo: "Candidato", classe: "c-cand" },
  empresa: { rotulo: "Empresa", classe: "c-emp" },
  liberacao: { rotulo: "Liberação", classe: "c-emp" },
  compra: { rotulo: "Compra", classe: "c-ok" },
};

export function AoVivoLista({ itens }: { itens: AoVivo[] }) {
  return (
    <div className="panel">
      <div className="panel-h">
        <h2>Ao vivo</h2>
        <span className="small muted">últimas entradas</span>
      </div>
      <div className="panel-b">
        {itens.length ? (
          <div className="adm-vivo">
            {itens.map((e, i) => {
              const t = TIPO_VIVO[e.tipo];
              const corpo = (
                <>
                  <span className={`adm-tipo ${t.classe}`}>{t.rotulo}</span>
                  <span className="adm-vivo-t">{e.titulo}</span>
                  <span className="small muted">
                    {quando(e.em)}
                    {e.detalhe && ` · ${e.detalhe}`}
                  </span>
                </>
              );
              return e.empresa_id ? (
                <Link key={i} href={`/admin/empresas?id=${e.empresa_id}`}>
                  {corpo}
                </Link>
              ) : (
                <div key={i}>{corpo}</div>
              );
            })}
          </div>
        ) : (
          <Vazio titulo="Ninguém entrou ainda" />
        )}
      </div>
    </div>
  );
}

export function Funil({ titulo, cor, etapas, nota }: { titulo: string; cor: Cor; etapas: [string, number][]; nota?: string }) {
  const max = Math.max(1, ...etapas.map(([, v]) => v));
  return (
    <div className="panel">
      <div className="panel-h">
        <h2>{titulo}</h2>
        <span className="small muted">pessoas únicas</span>
      </div>
      <div className="panel-b adm-funil">
        {etapas.map(([rotulo, v], i) => {
          const antes = i > 0 ? etapas[i - 1][1] : 0;
          return (
            <div className="adm-funil-l" key={rotulo}>
              <span>{rotulo}</span>
              <div className="adm-funil-b">
                <i className={`c-${cor}`} style={{ width: `${(v / max) * 100}%`, opacity: 1 - i * 0.1 }} />
              </div>
              <b className="num">
                {n(v)}
                {i > 0 && <small>{antes ? `${Math.round((v / antes) * 100)}% da etapa` : "—"}</small>}
              </b>
            </div>
          );
        })}
        {nota && <p className="small muted adm-funil-nota">{nota}</p>}
      </div>
    </div>
  );
}

export function TabelaOrigens({ linhas }: { linhas: OrigemLinha[] }) {
  return (
    <div className="adm-tabela-rola">
      <table className="t adm-dash-t">
        <thead>
          <tr>
            <th>Origem</th>
            <th>Campanha</th>
            <th>Entrada</th>
            <th className="n">Visitas</th>
            <th className="n">Cadastros</th>
            <th className="n">Conversão</th>
          </tr>
        </thead>
        <tbody>
          {linhas.map((l) => (
            <tr key={`${l.origem}|${l.campanha}|${l.entrada}`}>
              <td>{l.origem}</td>
              <td className="adm-camp">{l.campanha || "—"}</td>
              <td>
                <span className={`adm-tipo ${l.entrada === "candidato" ? "c-cand" : "c-emp"}`}>{l.entrada === "candidato" ? "Candidato" : "Empresa"}</span>
              </td>
              <td className="n">{n(l.visitas)}</td>
              <td className="n">{n(l.cadastros)}</td>
              <td className="n">{l.visitas ? `${(Math.round((l.cadastros / l.visitas) * 1000) / 10).toLocaleString("pt-BR")}%` : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
