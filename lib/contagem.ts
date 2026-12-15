import { createClient } from "@supabase/supabase-js";

// Totais públicos da base por área (função contagem_por_categoria, liberada para anon).
// Só números agregados: nenhum dado de candidato sai daqui.
export type AreaCadastro = { categoria: string; total: number };

export const NOMES_AREAS: Record<string, string> = {
  producao: "Produção e qualidade",
  logistica: "Motoristas e logística",
  empilhadeira: "Empilhadeira e movimentação",
  manutencao: "Manutenção industrial",
  ferramentaria: "Ferramentaria e usinagem",
  solda: "Solda e caldeiraria",
};

export async function contarAreas(): Promise<AreaCadastro[]> {
  try {
    const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
      auth: { persistSession: false },
    });
    const { data } = await sb.rpc("contagem_por_categoria");
    return ((data ?? []) as { categoria: string; total: number | string }[])
      .map((a) => ({ categoria: a.categoria, total: Number(a.total) }))
      .filter((a) => a.total > 0 && NOMES_AREAS[a.categoria])
      .sort((a, b) => b.total - a.total);
  } catch {
    return [];
  }
}

export function totalCadastro(areas: AreaCadastro[]) {
  return areas.reduce((s, a) => s + a.total, 0);
}

export const formatarNumero = (n: number) => new Intl.NumberFormat("pt-BR").format(n);
