import { supabaseServer } from "./supabase/server";
import { mensagemErro } from "./erros";

export type DadosEmpresa = { empresa: string; cnpj: string; whatsapp: string; municipio_id: number; nome: string };

export function lerDadosEmpresa(form: FormData): DadosEmpresa | { erro: string } {
  const empresa = String(form.get("empresa") ?? "").trim();
  const cnpj = String(form.get("cnpj") ?? "").replace(/\D/g, "");
  const tel = String(form.get("whatsapp") ?? "").replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
  const municipio_id = Number(form.get("municipio_id"));
  const nome = String(form.get("nome") ?? "").trim();
  if (!empresa || !nome) return { erro: "Preencha seu nome e o nome da empresa." };
  if (cnpj.length !== 14) return { erro: "CNPJ inválido. Confira os 14 números." };
  if (tel.length < 10 || tel.length > 11) return { erro: "WhatsApp inválido. Use DDD + número." };
  if (!municipio_id) return { erro: "Selecione a cidade da empresa." };
  return { empresa, cnpj, whatsapp: "+55" + tel, municipio_id, nome };
}

// Cria a empresa e vincula o usuário logado (ganha os 2 contatos grátis no banco).
export async function criarEmpresa(d: DadosEmpresa): Promise<string | null> {
  const supabase = await supabaseServer();
  const { error } = await supabase.rpc("cadastrar_empresa", {
    p_nome_empresa: d.empresa,
    p_cnpj: d.cnpj,
    p_municipio_id: d.municipio_id,
    p_whatsapp: d.whatsapp,
    p_nome_usuario: d.nome,
  });
  return error ? mensagemErro(error) : null;
}

// ---------- Cadastro curto (empresa vinda da vitrine) ----------
// Só nome, e-mail, CNPJ e telefone. Nome e cidade da empresa saem da consulta do CNPJ;
// o resto (conferir empresa e cidade, criar senha) fica para quando ela for comprar créditos.

export type DadosCurtos = { nome: string; cnpj: string; whatsapp: string };

export function lerDadosCurtos(form: FormData): DadosCurtos | { erro: string } {
  const nome = String(form.get("nome") ?? "").trim();
  const cnpj = String(form.get("cnpj") ?? "").replace(/\D/g, "");
  const tel = String(form.get("whatsapp") ?? "").replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
  if (!nome) return { erro: "Preencha seu nome." };
  if (!cnpjValido(cnpj)) return { erro: "CNPJ inválido. Confira os 14 números." };
  if (tel.length < 10 || tel.length > 11) return { erro: "Telefone inválido. Use DDD + número." };
  return { nome, cnpj, whatsapp: "+55" + tel };
}

// Confere os dígitos verificadores do CNPJ.
export function cnpjValido(c: string) {
  if (!/^\d{14}$/.test(c) || /^(\d)\1{13}$/.test(c)) return false;
  const dv = (base: string) => {
    let soma = 0;
    let peso = base.length - 7;
    for (const n of base) {
      soma += Number(n) * peso--;
      if (peso < 2) peso = 9;
    }
    const r = soma % 11;
    return r < 2 ? 0 : 11 - r;
  };
  return dv(c.slice(0, 12)) === Number(c[12]) && dv(c.slice(0, 13)) === Number(c[13]);
}

export const formatarCnpj = (c: string) => c.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");

// Nome e cidade da empresa pela BrasilAPI (dados públicos da Receita). Se não responder, segue sem.
export async function consultarCnpj(cnpj: string): Promise<{ nome: string | null; municipio_id: number | null }> {
  try {
    const r = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${cnpj}`, { signal: AbortSignal.timeout(5000), cache: "no-store" });
    if (!r.ok) return { nome: null, municipio_id: null };
    const j = (await r.json()) as { nome_fantasia?: string; razao_social?: string; codigo_municipio_ibge?: number };
    const nome = (j.nome_fantasia || j.razao_social || "").trim() || null;
    const ibge = Number(j.codigo_municipio_ibge);
    return { nome, municipio_id: /^\d{7}$/.test(String(ibge)) ? ibge : null };
  } catch {
    return { nome: null, municipio_id: null };
  }
}

// Cria a empresa do cadastro curto. Ganha os 2 contatos grátis como no cadastro completo.
export async function criarEmpresaCurta(d: DadosCurtos): Promise<string | null> {
  const receita = await consultarCnpj(d.cnpj);
  const supabase = await supabaseServer();
  let municipio = receita.municipio_id;
  if (municipio) {
    const { data } = await supabase.from("municipios").select("id").eq("id", municipio).maybeSingle();
    if (!data) municipio = null;
  }
  const { error } = await supabase.rpc("cadastrar_empresa", {
    p_nome_empresa: receita.nome ?? `CNPJ ${formatarCnpj(d.cnpj)}`,
    p_cnpj: d.cnpj,
    p_municipio_id: municipio,
    p_whatsapp: d.whatsapp,
    p_nome_usuario: d.nome,
  });
  return error ? mensagemErro(error) : null;
}

// Só aceita voltar para a busca (vindo da vitrine) ou para o painel.
export function destinoCadastro(v: unknown) {
  const s = typeof v === "string" ? v : "";
  return /^\/app\/busca(\?[\w=&%.-]*)?$/.test(s) ? s : "/app?bemvindo=1";
}
