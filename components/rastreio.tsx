"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { registrarEvento } from "@/lib/rastreio";

// Mede as entradas do site para o dashboard do admin:
// - visita a cada página aberta (menos o próprio /admin);
// - clique em qualquer link para /sou-profissional (candidato) ou /cadastro (empresa);
// - primeiro campo tocado no formulário de cadastro (candidato ou empresa).
export function Rastreio() {
  const pagina = usePathname();

  useEffect(() => {
    if (pagina.startsWith("/admin") || pagina.startsWith("/auth")) return;
    registrarEvento("visita");

    let comecou = false;
    // Safari não dá foco em botão ao clicar, então o clique também conta como início.
    const marcarInicio = (alvo: EventTarget | null) => {
      if (comecou || !(pagina.startsWith("/sou-profissional") || pagina === "/cadastro")) return;
      if (!(alvo as Element | null)?.closest?.("form")) return;
      comecou = true;
      registrarEvento("inicio_formulario");
    };
    const aoClicar = (e: MouseEvent) => {
      marcarInicio(e.target);
      const a = (e.target as Element | null)?.closest?.("a[href], [data-evento]");
      if (!a) return;
      const marcado = a.getAttribute("data-evento");
      if (marcado === "clique_candidato" || marcado === "clique_empresa") return registrarEvento(marcado);
      let destino = "";
      try {
        const url = new URL(a.getAttribute("href") ?? "", location.href);
        if (url.host === location.host) destino = url.pathname;
      } catch {}
      if (destino.startsWith("/sou-profissional") && !pagina.startsWith("/sou-profissional")) registrarEvento("clique_candidato");
      else if ((destino === "/cadastro" || destino === "/empresas") && pagina !== destino && pagina !== "/cadastro")
        registrarEvento("clique_empresa");
    };
    const aoFocar = (e: FocusEvent) => marcarInicio(e.target);
    document.addEventListener("click", aoClicar, true);
    document.addEventListener("focusin", aoFocar);
    return () => {
      document.removeEventListener("click", aoClicar, true);
      document.removeEventListener("focusin", aoFocar);
    };
  }, [pagina]);

  return null;
}
