import { Inicio } from "@/components/inicio";
import { contarAreas } from "@/lib/contagem";
import "./inicio.css";

export const metadata = {
  title: "Fábrica de Candidatos · Talentos sob demanda",
  description:
    "Empresas encontram profissionais da indústria e da logística perto da fábrica. Profissionais se cadastram grátis e são chamados no WhatsApp.",
};

// A contagem por área é refeita a cada 10 minutos (a página continua estática entre uma e outra).
export const revalidate = 600;

// Página inicial: só a escolha entre empresa (/empresas) e candidato (/sou-profissional).
export default async function Home() {
  return <Inicio areas={await contarAreas()} />;
}
