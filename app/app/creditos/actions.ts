"use server";
import { redirect } from "next/navigation";
import { supabaseServer } from "@/lib/supabase/server";
import { MAX_CREDITOS, MIN_CREDITOS } from "@/lib/precos";
import { mensagemErro } from "@/lib/erros";
import { minhaConta } from "@/lib/conta";

// O Mercado Pago é chamado pela Edge Function mp-checkout (no Supabase), onde fica o Access Token.
export async function comprar(form: FormData) {
  const quantidade = Math.round(Number(form.get("quantidade")));
  if (!Number.isFinite(quantidade) || quantidade < MIN_CREDITOS || quantidade > MAX_CREDITOS) {
    redirect("/app/creditos?erro=QUANTIDADE_INVALIDA");
  }
  const supabase = await supabaseServer();
  if (await faltaCompletar(supabase)) redirect("/app/creditos");
  const { data, error } = await supabase.functions.invoke<{ url?: string }>("mp-checkout", { body: { acao: "comprar", quantidade } });
  if (!error && data?.url) redirect(data.url);
  let codigo = "MERCADO_PAGO_FALHOU";
  const resposta = (error as { context?: unknown } | null)?.context;
  if (resposta instanceof Response) {
    const r = (await resposta.json().catch(() => null)) as { erro?: string } | null;
    if (r?.erro) codigo = r.erro;
  }
  redirect(`/app/creditos?erro=${codigo}`);
}

// Fim do cadastro curto: nome da empresa, cidade e senha. Marca o usuário como completo.
export async function completarParaComprar(_: { erro?: string } | null, form: FormData): Promise<{ erro?: string } | null> {
  const empresa = String(form.get("empresa") ?? "").trim();
  const municipio = Number(form.get("municipio_id"));
  const senha = String(form.get("senha") ?? "");
  if (!empresa) return { erro: "Preencha o nome da empresa." };
  if (!municipio) return { erro: "Selecione a cidade da empresa." };
  if (senha.length < 8) return { erro: "A senha precisa ter pelo menos 8 caracteres." };

  const { empresa: minha } = await minhaConta();
  if (!minha) return { erro: "Complete o cadastro da empresa para liberar contatos." };
  const supabase = await supabaseServer();
  const { error } = await supabase.rpc("atualizar_empresa", {
    p_nome: empresa,
    p_whatsapp: null,
    p_municipio_id: municipio,
    p_mensagem_whatsapp: minha.mensagem_whatsapp,
  });
  if (error) return { erro: mensagemErro(error) };
  const { error: e2 } = await supabase.auth.updateUser({ password: senha, data: { cadastro_completo: true } });
  if (e2) {
    if (e2.code === "weak_password") return { erro: "Senha fraca. Use pelo menos 8 caracteres, misturando letras e números." };
    return { erro: "Não foi possível salvar a senha. Tente de novo." };
  }
  redirect("/app/creditos");
}

// Quem veio do cadastro curto só compra depois de completar os dados.
async function faltaCompletar(supabase: Awaited<ReturnType<typeof supabaseServer>>) {
  const { data } = await supabase.auth.getUser();
  const m = data.user?.user_metadata ?? {};
  return Boolean(m.cadastro_curto && !m.cadastro_completo);
}
