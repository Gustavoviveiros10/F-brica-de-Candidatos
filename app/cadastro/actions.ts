"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { criarEmpresa, lerDadosEmpresa } from "@/lib/empresa";
import { origemSite } from "@/lib/origem";
import { COOKIE_SESSAO } from "@/lib/rastreio-comum";
import type { EstadoForm } from "../entrar/actions";

export async function cadastrar(_: EstadoForm, form: FormData): Promise<EstadoForm> {
  const dados = lerDadosEmpresa(form);
  if ("erro" in dados) return dados;
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const senha = String(form.get("senha") ?? "");
  if (senha.length < 8) return { erro: "A senha precisa ter pelo menos 8 caracteres." };
  if (form.get("termos") !== "on") return { erro: "Aceite os termos de uso e a política de privacidade." };

  // Vindo da vitrine da home: depois da conta criada, abre a busca na mesma região.
  const proximoForm = String(form.get("proximo") ?? "");
  const proximo = /^\/app\/busca(\?[\w=&%.-]*)?$/.test(proximoForm) ? proximoForm : "/app";

  // Sessão do rastreio do site: liga a empresa à origem (anúncio, Google...) mesmo se ela
  // confirmar o e-mail em outro aparelho.
  const sessao = (await cookies()).get(COOKIE_SESSAO)?.value;
  const fc_sessao = sessao && /^[0-9a-f-]{36}$/.test(sessao) ? sessao : undefined;

  const supabase = await supabaseServer();
  const { data, error } = await supabase.auth.signUp({
    email,
    password: senha,
    options: {
      emailRedirectTo: `${await origemSite()}/auth/callback?next=${encodeURIComponent(proximo)}`,
      // Guardado no usuário para concluir o cadastro depois da confirmação do e-mail.
      data: { ...dados, termos_aceitos_em: new Date().toISOString(), ...(fc_sessao && { fc_sessao }) },
    },
  });
  if (error) {
    if (error.code === "user_already_exists") return { erro: "Esse e-mail já tem conta. Entre ou recupere a senha." };
    if (error.code === "weak_password") return { erro: "Senha fraca. Use pelo menos 8 caracteres, misturando letras e números." };
    if (error.code === "over_email_send_rate_limit") return { erro: "Muitas tentativas. Espere alguns minutos e tente de novo." };
    return { erro: "Não foi possível criar a conta. Tente de novo." };
  }

  // Com confirmação de e-mail ligada, o Supabase não dá erro para e-mail repetido:
  // devolve um usuário sem identidades e não manda e-mail nenhum.
  if (data.user && (data.user.identities?.length ?? 0) === 0) {
    return { erro: "Esse e-mail já tem conta. Entre ou recupere a senha." };
  }
  if (!data.session) {
    return { ok: `Enviamos um link de confirmação para ${email}. Clique nele para ativar a conta.` };
  }
  const erro = await criarEmpresa(dados);
  redirect(erro ? "/completar-cadastro" : proximo === "/app" ? "/app?bemvindo=1" : proximo);
}
