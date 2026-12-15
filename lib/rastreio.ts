"use client";
import { supabaseBrowser } from "@/lib/supabase/client";
import { COOKIE_SESSAO } from "./rastreio-comum";

// Rastreio próprio do site (dashboard do admin). Sem IP, sem nome, sem contato:
// só uma sessão aleatória num cookie do próprio site e de onde a pessoa veio (UTM / site de origem).

export type TipoEvento =
  | "visita"
  | "clique_candidato"
  | "clique_empresa"
  | "inicio_formulario"
  | "cadastro_candidato"
  | "cadastro_empresa"
  | "vitrine_busca"
  | "compra_iniciada";

export type OrigemVisita = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  fbclid?: string;
  referrer?: string;
};

const CHAVE_ORIGEM = "fc_origem";
const VALIDADE_ORIGEM = 30 * 24 * 3600 * 1000; // a origem vale 30 dias (igual à janela de anúncio)
const CAMPOS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"] as const;

const uuid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
        (Number(c) ^ (Math.random() * 16) >> (Number(c) / 4)).toString(16),
      );

export function sessao(): string {
  const atual = document.cookie.match(new RegExp(`(?:^|; )${COOKIE_SESSAO}=([0-9a-f-]{36})`))?.[1];
  const id = atual ?? uuid();
  // Renova por 1 ano a cada visita. Lax: vai junto quando a pessoa volta pelo link do e-mail.
  document.cookie = `${COOKIE_SESSAO}=${id}; path=/; max-age=31536000; samesite=lax${location.protocol === "https:" ? "; secure" : ""}`;
  return id;
}

// Primeiro toque: guarda a origem da primeira visita (ou de uma nova campanha) por 30 dias.
export function origem(): OrigemVisita {
  let salva: { em: number; o: OrigemVisita } | null = null;
  try {
    salva = JSON.parse(localStorage.getItem(CHAVE_ORIGEM) ?? "null");
  } catch {}
  const q = new URLSearchParams(location.search);
  const nova: OrigemVisita = {};
  for (const k of CAMPOS) {
    const v = q.get(k);
    if (v) nova[k] = v.slice(0, 120);
  }
  if (!nova.utm_source && nova.fbclid) nova.utm_source = "facebook";
  let ref = "";
  try {
    ref = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : "";
  } catch {}
  if (ref && ref !== location.hostname.replace(/^www\./, "")) nova.referrer = ref;

  const temNova = Object.keys(nova).length > 0;
  const valida = salva && Date.now() - salva.em < VALIDADE_ORIGEM;
  // Campanha nova (UTM) substitui a anterior; só site de origem não apaga uma campanha guardada.
  if (temNova && (!valida || nova.utm_source || !salva!.o.utm_source)) {
    salva = { em: Date.now(), o: nova };
    try {
      localStorage.setItem(CHAVE_ORIGEM, JSON.stringify(salva));
    } catch {}
  }
  return valida || temNova ? salva!.o : {};
}

const dispositivo = () => (matchMedia("(pointer: coarse)").matches || innerWidth < 760 ? "celular" : "computador");

export function registrarEvento(tipo: TipoEvento) {
  try {
    if (navigator.webdriver || /bot|crawl|spider|preview/i.test(navigator.userAgent)) return;
    const o = origem();
    void supabaseBrowser()
      .rpc("registrar_evento", {
        p_tipo: tipo,
        p_sessao: sessao(),
        p_pagina: location.pathname,
        p_utm_source: o.utm_source ?? null,
        p_utm_medium: o.utm_medium ?? null,
        p_utm_campaign: o.utm_campaign ?? null,
        p_utm_content: o.utm_content ?? null,
        p_referrer: o.referrer ?? null,
        p_dispositivo: dispositivo(),
      })
      .then(() => undefined, () => undefined);
  } catch {
    // Rastreio nunca pode quebrar a página.
  }
}
