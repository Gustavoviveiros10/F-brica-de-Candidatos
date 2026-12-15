"use client";

import Link from "next/link";
import { useState } from "react";
import { ModalCadastroVitrine, type PedidoLiberar } from "./modal-cadastro-vitrine";
import { AvatarInicial } from "./avatar-inicial";
import { Icon } from "@/lib/icons-component";
import { DISPONIBILIDADES, TEMPERATURAS, TURNOS, experiencia } from "@/lib/formato";
import {
  linkCadastroVitrine,
  type ProfissionalVitrine, type RespostaVitrine,
} from "@/lib/vitrine";

// Resultado da vitrine da página das empresas (/empresas): quem está na região do CEP buscado.
// Sem login e sem contato: "Liberar grátis" abre o cadastro num popup, na mesma tela, com os 2 contatos grátis.
// O formulário fica na hero (components/busca-empresa.tsx).

export type Ok = Extract<RespostaVitrine, { ok: true }>;

const quando = (dias: number) => (dias <= 0 ? "hoje" : dias === 1 ? "ontem" : `há ${dias} dias`);

function Cartao({ p, onLiberar }: { p: ProfissionalVitrine; onLiberar: () => void }) {
  const t = TEMPERATURAS[p.temperatura] ?? TEMPERATURAS.frio;
  const chips = [...(p.habilidades ?? []).slice(0, 3), ...(p.cursos ?? []).slice(0, 2)];
  const disp = p.disponibilidade === "imediata" ? <b className="avail-now">Imediata</b> : `Em ${DISPONIBILIDADES[p.disponibilidade] ?? p.disponibilidade}`;


  return (
    <div className="cand">
      <AvatarInicial nome={p.funcao} temperatura={p.temperatura} />
      <div className="cand-main">
        <div className="cand-title">
          {p.funcao}
          <span className={`chip ${t.classe}`} title={t.dica}><Icon name="flame" />{t.rotulo}</span>
        </div>
        <div className="cand-meta">
          <span><Icon name="pin" />{p.cidade}/{p.uf} · {p.distancia_km} km</span>
          <span><Icon name="briefcase" />{experiencia(p.experiencia_anos)}</span>
          <span><Icon name="clock" />{disp}</span>
          <span title="Data do último cadastro do candidato"><Icon name="history" />Cadastro {quando(p.atualizado_ha_dias)}</span>
          {p.turno && p.turno !== "qualquer" && <span>{TURNOS[p.turno] ?? p.turno}</span>}
          {p.cnh && <span>CNH {p.cnh}</span>}
        </div>
        {chips.length > 0 && <div className="chips">{chips.map((s) => <span key={s} className="chip chip-brand">{s}</span>)}</div>}
      </div>
      <div className="cand-actions">
        <button type="button" className="btn btn-primary btn-sm" onClick={onLiberar}><Icon name="unlock" /> Liberar grátis</button>
      </div>
    </div>
  );
}

export function Resultados({ r, erro, carregando }: { r: Ok | null; erro: string | null; carregando: boolean }) {
  const [pedido, setPedido] = useState<PedidoLiberar | null>(null);
  if (erro) return <div className="lock-box vt-aviso" role="alert"><Icon name="alert" /><div>{erro}</div></div>;
  if (!r) return carregando ? <div className="vt-carregando" aria-live="polite">Buscando profissionais na região...</div> : null;

  const geral = linkCadastroVitrine({ cidadeId: r.cidade.id, raio: r.raio, area: r.area, cidade: `${r.cidade.nome}/${r.cidade.uf}` });
  const plural = r.total === 1 ? "profissional" : "profissionais";
  if (r.total === 0)
    return (
      <div className="vt-vazio" aria-live="polite">
        <b>Ainda não temos profissionais até {r.raio} km de {r.cidade.nome}/{r.cidade.uf}{r.area ? " nessa área" : ""}.</b>
        <span>Aumente a distância ou escolha outra área. A base cresce todo dia com a captação nas redes sociais.</span>
      </div>
    );

  return (
    <div className="vt-res" aria-live="polite">
      <div className="vt-res-h">
        <div>
          <b className="vt-total">{r.total.toLocaleString("pt-BR")} {plural}</b>
          <span> até {r.raio} km de {r.cidade.nome}/{r.cidade.uf}</span>
        </div>
        <span className="vt-ordem">Mais quentes e mais perto primeiro</span>
      </div>
      <div className="vt-lista">
        {r.itens.map((p, i) => (
          <Cartao key={i} p={p}
            onLiberar={() => setPedido({ cidadeId: r.cidade.id, raio: r.raio, area: r.area, funcao: p.funcao, onde: `${p.cidade}/${p.uf}` })} />
        ))}
      </div>
      <div className="vt-gratis">
        <div className="vt-gratis-txt">
          <Icon name="gift" />
          <div>
            <b>Crie sua conta e ganhe 2 contatos grátis.</b>
            <span>{r.total > r.itens.length ? `Veja os outros ${(r.total - r.itens.length).toLocaleString("pt-BR")} ${plural}, ` : ""}compare os perfis e libere nome e WhatsApp sem pagar nada.</span>
          </div>
        </div>
        <Link className="btn btn-primary" href={geral}>Criar conta grátis</Link>
      </div>
      {pedido && <ModalCadastroVitrine pedido={pedido} onFechar={() => setPedido(null)} />}
      <p className="vt-nota"><Icon name="lock" /> Nome, WhatsApp e e-mail só aparecem depois de liberar o contato.</p>
    </div>
  );
}
