"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { FormCadastro } from "@/app/cadastro/form";
import { Icon } from "@/lib/icons-component";
import { destinoBuscaVitrine } from "@/lib/vitrine";

// Popup do "Liberar grátis" da vitrine: o cadastro curto abre na mesma tela, sem trocar de página.
// Depois de confirmar o e-mail, a empresa cai na busca já na mesma cidade, raio e área.
export type PedidoLiberar = { cidadeId: number; raio: number; area: string; funcao?: string; onde?: string };

export function ModalCadastroVitrine({ pedido, onFechar }: { pedido: PedidoLiberar; onFechar: () => void }) {
  const fechar = useRef(onFechar);
  fechar.current = onFechar;
  useEffect(() => {
    document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && fechar.current();
    window.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", esc);
    };
  }, []);

  const proximo = destinoBuscaVitrine({ cidade: pedido.cidadeId, raio: pedido.raio, area: pedido.area });
  const { funcao, onde } = pedido;

  return (
    <div className="overlay center" role="dialog" aria-modal="true" aria-labelledby="mcv-titulo"
      onClick={(e) => e.target === e.currentTarget && onFechar()}>
      <section className="modal modal-cadastro">
        <button type="button" className="icon-btn drawer-close" aria-label="Fechar" onClick={onFechar}>
          <Icon name="close" />
        </button>
        <h2 id="mcv-titulo">Crie sua conta</h2>
        <div className="cad-vitrine" role="status">
          <Icon name="gift" />
          <div>
            <b>Você ganha 2 contatos grátis.</b>
            <span>
              {funcao
                ? `Crie a conta e use um deles para liberar o contato desse ${funcao}${onde ? ` de ${onde}` : ""}. `
                : `Crie a conta e libere os profissionais${onde ? ` perto de ${onde}` : " da sua região"} sem pagar. `}
              Leva 1 minuto.
            </span>
          </div>
        </div>
        <FormCadastro proximo={proximo} />
        <p className="small muted" style={{ marginTop: 16, marginBottom: 0 }}>
          Já tem conta? <Link className="linklike" href="/entrar">Entrar</Link>
        </p>
      </section>
    </div>
  );
}
