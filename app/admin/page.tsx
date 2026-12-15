import "./dashboard.css";
import { supabaseServer } from "@/lib/supabase/server";
import type { AoVivo, Dashboard, OrigemLinha } from "@/lib/admin";
import { PainelDashboard, type Estilo } from "@/components/admin/painel-dashboard";

type Params = { p?: string; de?: string; ate?: string; estilo?: string };

const DIAS: Record<string, number> = { hoje: 1, "7": 7, "30": 30, "90": 90 };
const DATA = /^\d{4}-\d{2}-\d{2}$/;
const hojeSP = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
const menosDias = (iso: string, d: number) => new Date(Date.parse(iso + "T12:00:00Z") - d * 86400000).toISOString().slice(0, 10);

function periodoDe(p: Params) {
  const hoje = hojeSP();
  if (p.p === "custom" && p.de && DATA.test(p.de)) {
    const ate = p.ate && DATA.test(p.ate) && p.ate >= p.de ? p.ate : hoje;
    return { chave: "custom", de: p.de, ate: ate > hoje ? hoje : ate, hoje };
  }
  const chave = p.p && p.p in DIAS ? p.p : "30";
  return { chave, de: menosDias(hoje, DIAS[chave] - 1), ate: hoje, hoje };
}

// Dashboard do admin: quem entra (candidato x empresa), por onde e até onde vai.
export default async function AdminDashboard({ searchParams }: { searchParams: Promise<Params> }) {
  const p = await searchParams;
  const periodo = periodoDe(p);
  const supabase = await supabaseServer();
  const [dash, origens, vivo] = await Promise.all([
    supabase.rpc("admin_dashboard", { p_de: periodo.de, p_ate: periodo.ate }),
    supabase.rpc("admin_dashboard_origens", { p_de: periodo.de, p_ate: periodo.ate }),
    supabase.rpc("admin_ao_vivo", { p_limite: 8 }),
  ]);
  if (dash.error) throw new Error(dash.error.message);
  const estilo: Estilo = p.estilo === "b" || p.estilo === "c" ? p.estilo : "a";

  return (
    <PainelDashboard
      estilo={estilo}
      dados={{
        d: dash.data as Dashboard,
        origens: (origens.data ?? []) as OrigemLinha[],
        vivo: (vivo.data ?? []) as AoVivo[],
        periodo,
        base: "/admin",
      }}
    />
  );
}
