import { NextResponse, type NextRequest } from "next/server";
import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { AREAS_VITRINE, RAIOS_VITRINE, limparCep, type ProfissionalVitrine, type RespostaVitrine } from "@/lib/vitrine";

// GET /api/vitrine?cep=09010000&raio=25&area=empilhadeira
// 1. CEP -> cidade (código IBGE) pelo ViaCEP; se ele falhar, pela BrasilAPI.
// 2. Cidade + raio -> profissionais pela função vitrine_regiao do Supabase (só dados profissionais).

type Cidade = { id: number; nome: string; uf: string };

const supabase = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false },
  });

async function cidadeDoCep(cep: string): Promise<Cidade | null | "invalido"> {
  // ViaCEP: grátis, sem chave, devolve o código IBGE da cidade (= municipios.id no banco).
  try {
    const r = await fetch(`https://viacep.com.br/ws/${cep}/json/`, { next: { revalidate: 60 * 60 * 24 * 7 }, signal: AbortSignal.timeout(4000) });
    if (r.ok) {
      const j = await r.json();
      if (j?.erro) return "invalido";
      if (j?.ibge) return { id: Number(j.ibge), nome: j.localidade, uf: j.uf };
    }
  } catch {}
  // Reserva: BrasilAPI (também grátis). Não traz o IBGE, então acha a cidade pelo nome + UF.
  try {
    const r = await fetch(`https://brasilapi.com.br/api/cep/v1/${cep}`, { next: { revalidate: 60 * 60 * 24 * 7 }, signal: AbortSignal.timeout(4000) });
    if (r.status === 404) return "invalido";
    if (r.ok) {
      const j = await r.json();
      const { data } = await supabase().from("municipios").select("id,nome,uf").eq("uf", j.state).ilike("nome", j.city).maybeSingle();
      if (data) return data as Cidade;
    }
  } catch {}
  return null;
}

// Cache de 10 minutos por cidade + raio + área: visitantes da mesma região não repetem a consulta.
const profissionais = unstable_cache(
  async (cidade: number, raio: number, area: string) => {
    const { data, error } = await supabase().rpc("vitrine_regiao", {
      p_municipio_id: cidade,
      p_raio_km: raio,
      p_categoria: area || null,
      p_limite: 6,
    });
    if (error) throw new Error(error.message);
    return (data ?? []) as (ProfissionalVitrine & { total: number })[];
  },
  ["vitrine_regiao"],
  { revalidate: 600 },
);

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const cep = limparCep(sp.get("cep") ?? "");
  const raioPedido = Number(sp.get("raio"));
  const raio = (RAIOS_VITRINE as readonly number[]).includes(raioPedido) ? raioPedido : 25;
  const area = AREAS_VITRINE.some((a) => a.valor === sp.get("area")) ? (sp.get("area") as string) : "";

  const resp = (corpo: RespostaVitrine, status = 200) =>
    NextResponse.json(corpo, { status, headers: corpo.ok ? { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600" } : {} });

  if (cep.length !== 8) return resp({ ok: false, erro: "Digite os 8 números do CEP." }, 400);
  const cidade = await cidadeDoCep(cep);
  if (cidade === "invalido") return resp({ ok: false, erro: "Não encontramos esse CEP. Confira os números." }, 404);
  if (!cidade) return resp({ ok: false, erro: "Não conseguimos consultar o CEP agora. Tente de novo em instantes." }, 503);

  try {
    const linhas = await profissionais(cidade.id, raio, area);
    const itens = linhas.map(({ total: _t, ...p }) => p);
    return resp({ ok: true, cidade, raio, area, total: Number(linhas[0]?.total ?? 0), itens });
  } catch {
    return resp({ ok: false, erro: "Não conseguimos buscar agora. Tente de novo em instantes." }, 500);
  }
}
