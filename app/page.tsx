import { createClient } from "@supabase/supabase-js";
import { Inicio, type AreaCadastro } from "@/components/inicio";
import "./inicio.css";

export const metadata = {
  title: "Fábrica de Candidatos · Talentos sob demanda",
  description:
    "Empresas encontram profissionais da indústria e da logística perto da fábrica. Profissionais se cadastram grátis e são chamados no WhatsApp.",
};

// A contagem por área é refeita a cada 10 minutos (a página continua estática entre uma e outra).
export const revalidate = 600;

async function contarAreas(): Promise<AreaCadastro[]> {
  try {
    const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
      auth: { persistSession: false },
    });
    // Só totais por área (função pública contagem_por_categoria): nenhum dado de candidato sai daqui.
    const { data } = await sb.rpc("contagem_por_categoria");
    return ((data ?? []) as { categoria: string; total: number | string }[]).map((a) => ({ categoria: a.categoria, total: Number(a.total) }));
  } catch {
    return [];
  }
}

// Página inicial: só a escolha entre empresa (/empresas) e candidato (/sou-profissional).
export default async function Home() {
  return <Inicio areas={await contarAreas()} />;
}
