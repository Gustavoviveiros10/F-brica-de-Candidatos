import { notFound } from "next/navigation";
import { HOME_HTML } from "@/lib/content/home";
import { MovimentoHome } from "@/components/movimento-home";
import { ReguaHome } from "@/components/regua-home";
import { VitrineRegiao, type VarianteVitrine } from "@/components/vitrine-regiao";

// Páginas TEMPORÁRIAS para o Gustavo escolher o layout da vitrine por CEP (a, b, c).
// Depois da escolha: a versão vai para content/home.html e esta pasta é apagada.
export const metadata = { robots: { index: false } };

const HERO_ACOES = /<div class="hero-actions"[\s\S]*?<\/div>(?= <\/div> <div class="hero-visual)/;
const DEPOIS_FAIXA = '<section class="section dif dif-c"';

function montar(v: VarianteVitrine) {
  if (v === "a") {
    return HOME_HTML.replace(HERO_ACOES, '<div id="vitrine-form" style="margin-top:28px"></div>').replace(
      '<div class="facts"',
      '<div id="vitrine-home"></div><div class="facts"',
    );
  }
  return HOME_HTML.replace(DEPOIS_FAIXA, `<div id="vitrine-home"></div>${DEPOIS_FAIXA}`);
}

export default async function TesteVitrine({ params }: { params: Promise<{ v: string }> }) {
  const { v } = await params;
  if (v !== "a" && v !== "b" && v !== "c") notFound();
  return (
    <>
      <div dangerouslySetInnerHTML={{ __html: montar(v) }} />
      <MovimentoHome />
      <ReguaHome />
      <VitrineRegiao variante={v} />
    </>
  );
}
