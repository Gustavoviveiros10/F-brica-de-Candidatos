import { notFound } from "next/navigation";
import { Inicio, type LayoutInicio } from "@/components/inicio";
import "../../inicio.css";

export const metadata = { robots: { index: false, follow: false } };

// Rotas temporárias para comparar os layouts A, B e C da página inicial. Sai quando o Gustavo escolher.
export default async function TesteInicio({ params }: { params: Promise<{ layout: string }> }) {
  const { layout } = await params;
  if (!["a", "b", "c"].includes(layout)) notFound();
  return <Inicio layout={layout as LayoutInicio} />;
}
