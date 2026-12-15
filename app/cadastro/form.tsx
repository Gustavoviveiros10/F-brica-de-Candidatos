"use client";
import Link from "next/link";
import { useActionState } from "react";
import { cadastrar } from "./actions";
import { BotaoEnviar } from "@/components/botao-enviar";

// Cadastro curto: só o necessário para liberar os 2 contatos grátis.
export function FormCadastro({ proximo }: { proximo?: string | null }) {
  const [estado, acao] = useActionState(cadastrar, null);
  if (estado?.ok) return <div className="form-ok" style={{ marginTop: 24 }} role="status">{estado.ok}</div>;
  return (
    <form action={acao}>
      {proximo && <input type="hidden" name="proximo" value={proximo} />}
      {estado?.erro && <div className="form-erro" role="alert">{estado.erro}</div>}
      <div className="field">
        <label htmlFor="su-nome">Seu nome</label>
        <input className="input" id="su-nome" name="nome" autoComplete="name" required />
      </div>
      <div className="field">
        <label htmlFor="su-email">E-mail</label>
        <input className="input" id="su-email" name="email" type="email" autoComplete="email" placeholder="voce@empresa.com.br" required />
      </div>
      <div className="grid2">
        <div className="field">
          <label htmlFor="su-cnpj">CNPJ da empresa</label>
          <input
            className="input"
            id="su-cnpj"
            name="cnpj"
            inputMode="numeric"
            placeholder="00.000.000/0000-00"
            pattern="\d{2}\.?\d{3}\.?\d{3}/?\d{4}-?\d{2}"
            title="Digite o CNPJ com 14 números"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="su-whatsapp">Telefone</label>
          <input className="input" id="su-whatsapp" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" placeholder="(11) 99999-0000" required />
        </div>
      </div>
      <label className="check">
        <input type="checkbox" name="termos" required />
        <span>
          Li e aceito os <Link className="linklike" href="/termos" target="_blank">termos de uso</Link> e a{" "}
          <Link className="linklike" href="/privacidade" target="_blank">política de privacidade</Link>.
        </span>
      </label>
      <BotaoEnviar enviando="Enviando...">Liberar meus 2 contatos grátis</BotaoEnviar>
      <p className="small muted" style={{ margin: 0 }}>Mandamos um link para o seu e-mail. É só clicar para confirmar.</p>
    </form>
  );
}
