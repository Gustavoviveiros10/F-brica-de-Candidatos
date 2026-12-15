"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AvatarInicial } from "./avatar-inicial";
import { Icon } from "@/lib/icons-component";
import { registrarEvento } from "@/lib/rastreio";
import { DISPONIBILIDADES, TEMPERATURAS, TURNOS, experiencia } from "@/lib/formato";
import {
  AREAS_VITRINE, RAIOS_VITRINE, limparCep, linkCadastroVitrine, mascaraCep,
  type ProfissionalVitrine, type RespostaVitrine,
} from "@/lib/vitrine";

// Vitrine da home (aba empresa): o visitante digita o CEP, escolhe o raio e vê quem está na região.
// Sem login e sem contato: "Liberar contato" leva ao cadastro com os 2 contatos grátis.
// A home é HTML estático: a seção entra no espaço <div id="vitrine-home">.
// Layout escolhido pelo Gustavo (2026-12-07): B "seção própria" (formulário à esquerda, lista à direita).

type Ok = Extract<RespostaVitrine, { ok: true }>;

const quando = (dias: number) => (dias <= 0 ? "hoje" : dias === 1 ? "ontem" : `há ${dias} dias`);

function Cartao({ p, href }: { p: ProfissionalVitrine; href: string }) {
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
        <Link className="btn btn-primary btn-sm" href={href}><Icon name="unlock" /> Liberar contato</Link>
      </div>
    </div>
  );
}

function Formulario({ cep, setCep, raio, setRaio, area, setArea, buscar, carregando }: {
  cep: string; setCep: (v: string) => void; raio: number; setRaio: (v: number) => void;
  area: string; setArea: (v: string) => void; buscar: () => void; carregando: boolean;
}) {
  return (
    <form className="vt-form" onSubmit={(e) => { e.preventDefault(); buscar(); }}>
      <div className="vt-campo vt-cep">
        <label htmlFor={"vt-cep"}>CEP da sua empresa</label>
        <input id={"vt-cep"} className="input" inputMode="numeric" autoComplete="postal-code" placeholder="00000-000"
          value={mascaraCep(cep)} onChange={(e) => setCep(limparCep(e.target.value))} maxLength={9} required />
      </div>
      <div className="vt-campo vt-raio">
        <span className="vt-rotulo" id={"vt-raio"}>Distância</span>
        <div className="vt-raios" role="radiogroup" aria-labelledby={"vt-raio"}>
          {RAIOS_VITRINE.map((r) => (
            <button key={r} type="button" role="radio" aria-checked={raio === r} className={raio === r ? "on" : ""} onClick={() => setRaio(r)}>
              {r} km
            </button>
          ))}
        </div>
      </div>
      <div className="vt-campo vt-area">
        <label htmlFor={"vt-area"}>Área</label>
        <select id={"vt-area"} className="input" value={area} onChange={(e) => setArea(e.target.value)}>
          {AREAS_VITRINE.map((a) => <option key={a.valor} value={a.valor}>{a.rotulo}</option>)}
        </select>
      </div>
      <button className="btn btn-primary vt-buscar" disabled={carregando || cep.length !== 8}>
        {carregando ? "Buscando..." : "Ver profissionais"}
        {!carregando && <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>}
      </button>
    </form>
  );
}

function Resultados({ r, erro, carregando }: { r: Ok | null; erro: string | null; carregando: boolean }) {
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
            href={linkCadastroVitrine({ cidadeId: r.cidade.id, raio: r.raio, area: r.area, funcao: p.funcao, cidade: `${p.cidade}/${p.uf}` })} />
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
      <p className="vt-nota"><Icon name="lock" /> Nome, WhatsApp e e-mail só aparecem depois de liberar o contato.</p>
    </div>
  );
}

export function VitrineRegiao() {
  const [alvo, setAlvo] = useState<HTMLElement | null>(null);
  const [cep, setCep] = useState("");
  const [raio, setRaio] = useState<number>(25);
  const [area, setArea] = useState("");
  const [r, setR] = useState<Ok | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => setAlvo(document.getElementById("vitrine-home")), []);

  const buscar = async (novo?: { raio?: number; area?: string }) => {
    if (cep.length !== 8) return;
    setCarregando(true);
    setErro(null);
    try {
      const q = new URLSearchParams({ cep, raio: String(novo?.raio ?? raio), area: novo?.area ?? area });
      const j = (await (await fetch(`/api/vitrine?${q}`)).json()) as RespostaVitrine;
      if (j.ok) {
        setR(j);
        registrarEvento("vitrine_busca");
      }
      else { setR(null); setErro(j.erro); }
    } catch {
      setR(null);
      setErro("Não conseguimos buscar agora. Tente de novo em instantes.");
    } finally {
      setCarregando(false);
    }
  };

  // Depois da primeira busca, trocar raio ou área já atualiza a lista.
  const trocarRaio = (v: number) => { setRaio(v); if (r) buscar({ raio: v }); };
  const trocarArea = (v: string) => { setArea(v); if (r) buscar({ area: v }); };

  const form = <Formulario cep={cep} setCep={setCep} raio={raio} setRaio={trocarRaio} area={area} setArea={trocarArea} buscar={() => buscar()} carregando={carregando} />;
  const res = <Resultados r={r} erro={erro} carregando={carregando} />;

  if (!alvo) return null;
  return createPortal(
      <section className="section vt-sec vt-sec-b" id="perto">
        <div className="wrap vt-b-grid">
          <div className="vt-b-lado">
            <span className="dif-kicker">Antes de criar a conta</span>
            <h2>Veja quem está perto da sua empresa</h2>
            <p>Digite o CEP, escolha a distância e veja os profissionais da região. Sem cadastro e sem pagar nada.</p>
            {form}
          </div>
          <div className="vt-b-res">
            {r || erro || carregando ? res : (
              <div className="vt-placeholder" aria-hidden="true">
                <Icon name="pin" />
                <b>Os profissionais da sua região aparecem aqui</b>
                <span>Com função, experiência, distância e temperatura.</span>
              </div>
            )}
          </div>
        </div>
      </section>,
    alvo,
  );
}
