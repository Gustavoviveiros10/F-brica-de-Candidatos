"use client";
import { useActionState } from "react";
import { completarParaComprar } from "./actions";
import { BotaoEnviar } from "@/components/botao-enviar";
import { SeletorCidade } from "@/components/campos-empresa";

// Quem entrou pelo cadastro curto completa aqui, antes da primeira compra: empresa, cidade e senha.
export function CompletarCompra({ empresa, uf, municipioId }: { empresa: string; uf?: string; municipioId?: number | null }) {
  const [estado, acao] = useActionState(completarParaComprar, null);
  return (
    <div className="panel" style={{ marginBottom: 28 }}>
      <div className="panel-h">
        <h2>Complete o cadastro para comprar créditos</h2>
      </div>
      <div className="panel-b">
        <p className="muted" style={{ marginTop: 0 }}>
          Confira os dados da empresa e crie uma senha. Depois disso você escolhe quantos contatos quer comprar.
        </p>
        <form action={acao}>
          {estado?.erro && <div className="form-erro" role="alert">{estado.erro}</div>}
          <div className="field">
            <label htmlFor="cc-empresa">Nome da empresa</label>
            <input className="input" id="cc-empresa" name="empresa" autoComplete="organization" defaultValue={empresa} required />
          </div>
          <SeletorCidade uf={uf} municipioId={municipioId ?? undefined} />
          <div className="field">
            <label htmlFor="cc-senha">Crie uma senha</label>
            <input className="input" id="cc-senha" name="senha" type="password" minLength={8} autoComplete="new-password" placeholder="Mínimo de 8 caracteres" required />
          </div>
          <BotaoEnviar enviando="Salvando...">Salvar e ver os pacotes</BotaoEnviar>
        </form>
      </div>
    </div>
  );
}
