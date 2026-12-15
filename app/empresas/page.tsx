import { HOME_HTML } from "@/lib/content/home";
import { MovimentoHome } from "@/components/movimento-home";
import { ReguaHome } from "@/components/regua-home";
import { VitrineRegiao } from "@/components/vitrine-regiao";

export const metadata = {
  title: "Para empresas · Fábrica de Candidatos",
  description:
    "Encontre profissionais da indústria e da logística perto da sua empresa. Pesquise e compare grátis, libere o contato só de quem importa.",
};

// Página das empresas: é o conteúdo que antes ficava na home (/).
export default function ParaEmpresas() {
  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: HOME_HTML }} />
      <MovimentoHome />
      <ReguaHome />
      <VitrineRegiao />
    </>
  );
}
