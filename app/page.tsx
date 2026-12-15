import { Inicio } from "@/components/inicio";
import "./inicio.css";

export const metadata = {
  title: "Fábrica de Candidatos · Talentos sob demanda",
  description:
    "Empresas encontram profissionais da indústria e da logística perto da fábrica. Profissionais se cadastram grátis e são chamados no WhatsApp.",
};

// Página inicial: só a escolha entre empresa (/empresas) e candidato (/sou-profissional).
export default function Home() {
  return <Inicio layout="b" />;
}
