import Link from "next/link";
import { BuscaEmpresa } from "@/components/busca-empresa";
import { CANDIDATO, Duvidas, Passos, RodapePublico, Seta, TopoPublico } from "@/components/publico";
import { ReguaCreditos } from "@/components/regua-creditos";
import { contarAreas, totalCadastro } from "@/lib/contagem";
import "../inicio.css";
import "../publico.css";

export const metadata = {
  title: "Para empresas · Profissionais da indústria perto da vaga · Fábrica de Candidatos",
  description:
    "Busque grátis pelo CEP da vaga, compare os perfis e libere o contato só de quem interessa. Sua empresa começa com 2 contatos liberados.",
};

// O total de profissionais é refeito a cada 10 minutos.
export const revalidate = 600;

const DENTRO = [
  { t: "Perfis em dia", d: "Cada perfil mostra a data do cadastro. Quem não atualiza há mais de 150 dias sai da busca." },
  { t: "Mais quentes e mais perto primeiro", d: "A lista começa por quem está disponível agora e mora mais perto do CEP da vaga, em raios de 10, 25, 50 e 100 km." },
  { t: "Filtros da vaga", d: "Para cada função, filtre pelas respostas do cadastro: máquinas, cursos, turno, CNH e o que mais a vaga pedir." },
  { t: "Currículo anexado", d: "Quando o profissional envia o currículo, ele chega junto com o contato liberado." },
];

const PERGUNTAS = [
  { p: "Serve para RH, consultoria e agência?", r: "Sim. Qualquer empresa com CNPJ que contrata para a indústria e a logística pode usar." },
  { p: "Preciso pagar para buscar candidatos?", r: "Não. Buscar, filtrar e comparar perfis não gasta crédito. Você usa 1 crédito só quando decide liberar o contato de alguém." },
  { p: "O que é a temperatura do candidato?", r: "É um indicador que combina disponibilidade e recência do perfil. Quente: disponível imediatamente e atualizado nos últimos 7 dias. Morno: disponível em breve ou atualizado há algumas semanas. Frio: disponibilidade mais distante ou perfil menos recente. Você pode filtrar só os quentes." },
  { p: "Quanto custa liberar um contato?", r: "Cada empresa nova ganha 2 contatos grátis. Depois, você compra créditos avulsos: de R$ 14 por contato em pacotes pequenos até R$ 6,90 comprando 100 de uma vez." },
  { p: "Se eu abrir o mesmo candidato de novo, gasto outro crédito?", r: "Não. Quem já foi liberado fica no seu histórico de contatos liberados, e você acessa quantas vezes quiser." },
  { p: "Os dados pessoais aparecem antes da liberação?", r: "Nunca. Nome, WhatsApp, telefone, e-mail e currículo só aparecem depois da liberação. Cada acesso fica registrado, em linha com a LGPD." },
  { p: "Tem mensalidade? Os créditos vencem?", r: "Não tem mensalidade nem fidelidade: você paga só quando compra créditos. Eles valem 12 meses, e cada compra nova renova o prazo do saldo inteiro." },
];

export default async function ParaEmpresas() {
  const total = totalCadastro(await contarAreas());

  return (
    <div className="in pb">
      <TopoPublico>
        <a className="in-topo-link hide-s" href="#como-funciona">Como funciona</a>
        <Link className="btn btn-secondary btn-sm pb-so-largo" href="/entrar">Entrar</Link>
        <Link className="btn btn-sm in-btn-empresa" href="/cadastro">Criar conta grátis</Link>
      </TopoPublico>

      <main>
        <BuscaEmpresa total={total} />

        <Passos
          id="como-funciona"
          eyebrow="Como funciona"
          titulo="3 passos."
          itens={[
            { t: "Digite o CEP da vaga", d: "Veja grátis quantos profissionais existem no raio que você escolher." },
            { t: "Compare os perfis", d: "Função, experiência, distância, disponibilidade e temperatura, sem pagar nada." },
            { t: "Libere só quem interessa", d: "1 crédito libera nome, WhatsApp, e-mail e currículo de 1 profissional." },
          ]}
        />

        <section className="pb-sec">
          <div className="wrap">
            <span className="in-eyebrow">Por dentro da busca</span>
            <h2 className="display pb-h2">O que você vê, e em que ordem.</h2>
            <div className="pb-grade4">
              {DENTRO.map((i) => (
                <div key={i.t}>
                  <b>{i.t}</b>
                  <span>{i.d}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="pb-sec pb-claro" id="planos">
          <div className="wrap pb-creditos">
            <div>
              <span className="in-eyebrow">Créditos</span>
              <h2 className="display pb-h2">Sem mensalidade. Pague só pelo contato liberado.</h2>
              <p className="pb-texto">
                Comece com 2 contatos grátis. Depois arraste a régua: quanto mais contatos, menor o preço de cada um. Pagamento único por Pix, boleto ou cartão.
              </p>
            </div>
            <ReguaCreditos inicial={25} hrefBotao="/cadastro" />
          </div>
        </section>

        <Duvidas titulo="Perguntas frequentes." itens={PERGUNTAS} />

        <section className="pb-final">
          <div className="wrap pb-final-in">
            <h2 className="display">Encontre o próximo profissional da sua vaga.</h2>
            <div className="pb-selo">
              <span className="pb-selo-tag">Teste grátis</span>
              <b>Sua empresa começa com 2 contatos liberados.</b>
            </div>
            <div className="in-botoes">
              <Link className="btn btn-lg in-btn-empresa" href="/cadastro">Criar conta grátis <Seta /></Link>
              <Link className="btn btn-lg in-btn-candidato in-btn-candidato-claro" href={CANDIDATO}>Sou candidato <Seta /></Link>
            </div>
          </div>
        </section>
      </main>

      <RodapePublico />
    </div>
  );
}
