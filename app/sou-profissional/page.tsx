import { PixelMeta } from "@/components/pixel-meta";
import { Duvidas, Passos, RodapePublico, Seta, TopoPublico } from "@/components/publico";
import { contarAreas, totalCadastro } from "@/lib/contagem";
import { createClient } from "@supabase/supabase-js";
import { acharFuncao, type PerguntaVaga } from "@/lib/cadastro-candidato";
import { FormCandidato } from "./form";
import "../inicio.css";
import "../publico.css";
import "./landing.css";

export const metadata = {
  title: "Cadastro grátis para quem trabalha na indústria · Fábrica de Candidatos",
  description: "Cadastre seu perfil grátis em 2 minutos e seja chamado no WhatsApp pelas indústrias da sua região.",
};

// A página é montada a cada visita (por causa do ?funcao), então o total de cadastrados vem sempre atualizado.
// ?funcao=9 já abre com a função marcada (útil num anúncio por cargo).
export default async function SouProfissional({ searchParams }: { searchParams: Promise<{ funcao?: string }> }) {
  const q = await searchParams;
  const id = Number(q.funcao);
  const funcao = id && acharFuncao(id) ? id : undefined;
  const [{ perguntas, familias }, areas] = await Promise.all([carregarPerguntas(), contarAreas()]);
  const total = totalCadastro(areas);

  return (
    <div className="in pb lp">
      <PixelMeta />
      <TopoPublico />

      <main>
        <section className="pb-hero pb-hero-candidato">
          <img className="pb-hero-foto" src="/img/foto-forklift.jpg" alt="" aria-hidden="true" />
          <div className="wrap pb-hero-in">
            <span className="in-eyebrow in-eyebrow-claro">Para quem trabalha na indústria e na logística</span>
            <h1 className="display">Seja encontrado por empresas da sua região. Grátis.</h1>
            <p className="pb-hero-txt">
              Indústrias e transportadoras buscam profissionais pelo CEP da vaga. Seu perfil aparece para quem está perto, e a empresa te chama direto no WhatsApp.
            </p>
            <div className="in-botoes">
              <a className="btn btn-lg pb-btn-candidato" href="#cadastro">Criar meu perfil grátis <Seta /></a>
            </div>
            {total > 0 && <p className="pb-hero-num"><b>{total.toLocaleString("pt-BR")}</b> profissionais já cadastrados.</p>}
          </div>
        </section>

        <Passos
          eyebrow="Como funciona"
          titulo="3 passos."
          itens={[
            { t: "Preencha o cadastro", d: "Função, experiência, cidade e quando pode começar. Leva uns 2 minutos." },
            { t: "Anexe o currículo", d: "É opcional. A empresa recebe o arquivo junto com o seu contato." },
            { t: "As empresas da região te encontram", d: "Quem se interessar te chama no WhatsApp. Você decide se responde. Sem custo nenhum." },
          ]}
        />

        <section className="pb-sec">
          <div className="wrap pb-dupla">
            <div>
              <span className="in-eyebrow">Privacidade</span>
              <h2 className="display pb-h2">Seu telefone não fica público.</h2>
            </div>
            <div className="pb-lista">
              <div><b>Só empresa cadastrada vê seu contato</b><span>WhatsApp, e-mail e currículo só aparecem para a empresa que escolher o seu perfil.</span></div>
              <div><b>Antes disso, só o lado profissional</b><span>A empresa vê seu primeiro nome, sua cidade, sua função e sua experiência.</span></div>
              <div><b>Fique quente na busca</b><span>Quem está disponível e com o cadastro em dia aparece primeiro para as empresas.</span></div>
            </div>
          </div>
        </section>

        <section className="pb-sec pb-claro" id="cadastro">
          <div className="wrap pb-form-col">
            <span className="in-eyebrow">Cadastro grátis</span>
            <h2 className="display pb-h2">Crie seu perfil profissional.</h2>
            <FormCandidato funcaoInicial={funcao} perguntas={perguntas} familias={familias} />
          </div>
        </section>

        <Duvidas
          titulo="Dúvidas."
          itens={[
            { p: "Tenho que pagar alguma coisa?", r: "Não. Para quem procura emprego é grátis, sempre. Quem paga são as empresas." },
            { p: "Quem vê meu telefone?", r: "Só a empresa cadastrada que escolher te chamar. Nas buscas aparecem apenas seu primeiro nome, sua função, cidade e experiência." },
            { p: "Já me cadastrei. Posso atualizar?", r: "Pode. Preencha de novo com o mesmo WhatsApp e seu perfil é atualizado, sem duplicar." },
            { p: "Como saio da Fábrica?", r: "Mande uma mensagem pedindo para sair e a gente tira seu perfil das buscas." },
          ]}
        />
      </main>

      <RodapePublico />
    </div>
  );
}

// Perguntas de cada tipo de vaga ficam no banco (tabela perguntas): mudar lá muda aqui.
async function carregarPerguntas() {
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    auth: { persistSession: false },
  });
  const [p, f] = await Promise.all([
    sb.from("perguntas").select("codigo,familia,ordem,texto,dica,tipo,opcoes,opcao_nenhuma,so_funcoes,obrigatoria").eq("ativa", true),
    sb.from("funcoes").select("id,familia").not("familia", "is", null),
  ]);
  return {
    perguntas: (p.data ?? []) as PerguntaVaga[],
    familias: Object.fromEntries((f.data ?? []).map((x) => [x.id, x.familia])) as Record<number, string>,
  };
}
