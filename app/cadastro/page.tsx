import Link from "next/link";
import { TelaAuth } from "@/components/marca";
import { Icon } from "@/lib/icons-component";
import { AREAS_VITRINE } from "@/lib/vitrine";
import { FormCadastro } from "./form";

export const metadata = { title: "Criar conta · Fábrica de Candidatos" };

type Params = { de?: string; cidade?: string; raio?: string; area?: string; funcao?: string; onde?: string };

// Quem clica em "Liberar contato" na vitrine da home chega aqui com a região escolhida.
// Depois de criar a conta, a busca abre já nessa cidade, raio e área.
function destinoVitrine(p: Params) {
  if (p.de !== "vitrine") return null;
  const q = new URLSearchParams();
  if (/^\d{7}$/.test(p.cidade ?? "")) q.set("cidade", p.cidade!);
  if (/^\d{1,3}$/.test(p.raio ?? "")) q.set("raio", p.raio!);
  if (AREAS_VITRINE.some((a) => a.valor && a.valor === p.area)) q.set("categoria", p.area!);
  return `/app/busca${q.size ? `?${q}` : ""}`;
}

export default async function Cadastro({ searchParams }: { searchParams: Promise<Params> }) {
  const p = await searchParams;
  const proximo = destinoVitrine(p);
  const funcao = p.funcao?.slice(0, 60);
  const onde = p.onde?.slice(0, 60);

  return (
    <TelaAuth titulo="2 contatos grátis para testar." texto="Sem cartão. Você só compra créditos se gostar.">
      <h1 className="display">Crie sua conta</h1>
      {proximo ? (
        <div className="cad-vitrine" role="status">
          <Icon name="gift" />
          <div>
            <b>Você ganha 2 contatos grátis.</b>
            <span>
              {funcao
                ? `Crie a conta e use um deles para liberar o contato desse ${funcao}${onde ? ` de ${onde}` : ""}. `
                : `Crie a conta e libere os profissionais${onde ? ` perto de ${onde}` : " da sua região"} sem pagar. `}
              Leva 1 minuto, sem cartão.
            </span>
          </div>
        </div>
      ) : (
        <p className="muted">Leva 1 minuto. Você começa com 2 contatos grátis, sem cartão.</p>
      )}
      <FormCadastro proximo={proximo} />
      <p className="small muted" style={{ marginTop: 16 }}>
        Já tem conta? <Link className="linklike" href="/entrar">Entrar</Link>
      </p>
    </TelaAuth>
  );
}
