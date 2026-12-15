"use server";
import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { criarEmpresaCurta, destinoCadastro, lerDadosCurtos } from "@/lib/empresa";
import { origemSite } from "@/lib/origem";
import type { EstadoForm } from "../entrar/actions";

// Cadastro curto da empresa: nome, e-mail, CNPJ e telefone, sem senha.
// A conta nasce com uma senha aleatória que ninguém sabe; a empresa entra pelo link de confirmação
// e cria a senha dela quando completar o cadastro (na hora de comprar créditos) ou em "Esqueci minha senha".
export async function cadastrar(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const dados = lerDadosCurtos(form);
  if ("erro" in dados) return dados;
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { erro: "E-mail inválido." };
  if (form.get("termos") !== "on") return { erro: "Aceite os termos de uso e a política de privacidade." };

  // Vindo da vitrine: depois de confirmar o e-mail, abre a busca na mesma região.
  const proximo = destinoCadastro(form.get("proximo"));

  const supabase = await supabaseServer();
  const { data, error } = await supabase.auth.signUp({
    email,
    password: randomBytes(24).toString("base64url"),
    options: {
      emailRedirectTo: `${await origemSite()}/auth/callback?next=${encodeURIComponent(proximo)}`,
      // Guardado no usuário para concluir o cadastro depois da confirmação do e-mail.
      data: { ...dados, cadastro_curto: true, proximo, termos_aceitos_em: new Date().toISOString() },
    },
  });
  if (error) {
    if (error.code === "user_already_exists") return { erro: "Esse e-mail já tem conta. Entre ou recupere a senha." };
    if (error.code === "over_email_send_rate_limit") return { erro: "Muitas tentativas. Espere alguns minutos e tente de novo." };
    return { erro: "Não foi possível criar a conta. Tente de novo." };
  }

  // Com confirmação de e-mail ligada, o Supabase não dá erro para e-mail repetido:
  // devolve um usuário sem identidades e não manda e-mail nenhum.
  if (data.user && (data.user.identities?.length ?? 0) === 0) {
    return { erro: "Esse e-mail já tem conta. Entre ou recupere a senha." };
  }
  if (!data.session) {
    return { ok: `Pronto! Enviamos um link para ${email}. Clique nele para confirmar o e-mail e liberar seus 2 contatos grátis.` };
  }
  const erro = await criarEmpresaCurta(dados);
  redirect(erro ? "/completar-cadastro" : proximo);
}
