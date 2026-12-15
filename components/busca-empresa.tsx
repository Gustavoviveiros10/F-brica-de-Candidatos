"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Resultados, type Ok } from "@/components/vitrine-regiao";
import { AREAS_VITRINE, RAIOS_VITRINE, limparCep, mascaraCep, type RespostaVitrine } from "@/lib/vitrine";
import { registrarEvento } from "@/lib/rastreio";

// Hero da página das empresas com a busca por CEP (sem login, sem dado de contato).
// O resultado aparece logo abaixo da hero, na seção #resultado.
export function BuscaEmpresa({ total }: { total: number }) {
  const [cep, setCep] = useState("");
  const [raio, setRaio] = useState<number>(25);
  const [area, setArea] = useState("");
  const [r, setR] = useState<Ok | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const resultado = useRef<HTMLElement>(null);

  const buscar = async (novo?: { raio?: number; area?: string }) => {
    if (cep.length !== 8) return;
    setCarregando(true);
    setErro(null);
    requestAnimationFrame(() => resultado.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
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
  const mostrar = r || erro || carregando;

  return (
    <>
      <section className="pb-hero pb-hero-empresa">
        <img className="pb-hero-foto" src="/img/foto-maint.jpg" alt="" aria-hidden="true" />
        <div className="wrap pb-hero-in">
          <span className="in-eyebrow in-eyebrow-claro">Para indústrias, RH, consultorias e agências</span>
          <h1 className="display">Profissionais da indústria perto da vaga, em minutos.</h1>
          {total > 0 && (
            <p className="pb-hero-num"><b>{total.toLocaleString("pt-BR")}</b> profissionais cadastrados. Busca grátis por CEP.</p>
          )}
          <div className="pb-selo">
            <span className="pb-selo-tag">Teste grátis</span>
            <b>Sua empresa começa com 2 contatos liberados.</b>
          </div>

          <form className="pb-busca" onSubmit={(e) => { e.preventDefault(); buscar(); }}>
            <div className="pb-campo pb-campo-cep">
              <label htmlFor="pb-cep">CEP da vaga</label>
              <input id="pb-cep" inputMode="numeric" autoComplete="postal-code" placeholder="00000-000"
                value={mascaraCep(cep)} onChange={(e) => setCep(limparCep(e.target.value))} maxLength={9} required />
            </div>
            <div className="pb-campo">
              <label htmlFor="pb-raio">Raio</label>
              <select id="pb-raio" value={raio} onChange={(e) => trocarRaio(Number(e.target.value))}>
                {RAIOS_VITRINE.map((v) => <option key={v} value={v}>{v} km</option>)}
              </select>
            </div>
            <div className="pb-campo pb-campo-area">
              <label htmlFor="pb-area">Área</label>
              <select id="pb-area" value={area} onChange={(e) => trocarArea(e.target.value)}>
                {AREAS_VITRINE.map((a) => <option key={a.valor} value={a.valor}>{a.rotulo}</option>)}
              </select>
            </div>
            <button className="btn btn-lg in-btn-empresa pb-busca-btn" disabled={carregando || cep.length !== 8}>
              {carregando ? "Buscando..." : "Ver profissionais"}
            </button>
          </form>
          <p className="pb-hero-links">
            Já tem conta? <Link href="/entrar">Entrar</Link>
            <span aria-hidden="true">·</span>
            <Link href="/cadastro">Prefiro criar a conta direto</Link>
          </p>
        </div>
      </section>

      <section ref={resultado} id="resultado" className={mostrar ? "pb-sec pb-resultado" : "pb-resultado-vazio"} aria-live="polite">
        {mostrar && (
          <div className="wrap pb-estreito">
            <Resultados r={r} erro={erro} carregando={carregando} />
          </div>
        )}
      </section>
    </>
  );
}
