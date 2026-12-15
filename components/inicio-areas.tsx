"use client";

import { useEffect, useRef, useState } from "react";

// Linhas de "Quem está no cadastro hoje": nome da área, número e barra proporcional à maior área.
// Quando a seção aparece na tela, os números sobem de 0 até o total e as barras crescem.
export type LinhaArea = { chave: string; nome: string; total: number };

const numero = new Intl.NumberFormat("pt-BR");
const DURACAO = 1400;

export function InicioAreas({ linhas }: { linhas: LinhaArea[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [progresso, setProgresso] = useState(0);
  const maior = Math.max(1, ...linhas.map((l) => l.total));

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProgresso(1);
      return;
    }
    let quadro = 0;
    const obs = new IntersectionObserver(
      (entradas) => {
        if (!entradas.some((e) => e.isIntersecting)) return;
        obs.disconnect();
        const inicio = performance.now();
        const passo = (agora: number) => {
          const t = Math.min(1, (agora - inicio) / DURACAO);
          setProgresso(1 - Math.pow(1 - t, 3));
          if (t < 1) quadro = requestAnimationFrame(passo);
        };
        quadro = requestAnimationFrame(passo);
      },
      { threshold: 0.25 },
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      cancelAnimationFrame(quadro);
    };
  }, []);

  return (
    <ul className="in-areas" ref={ref}>
      {linhas.map((l) => (
        <li key={l.chave}>
          <span className="in-area-nome">{l.nome}</span>
          <b className="in-area-num" aria-label={numero.format(l.total)}>
            {numero.format(Math.round(l.total * progresso))}
          </b>
          <span className="in-area-barra" aria-hidden="true">
            <span style={{ width: `${(l.total / maior) * 100 * progresso}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}
