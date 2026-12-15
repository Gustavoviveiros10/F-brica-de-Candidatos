// Vitrine pública da home: profissionais por CEP + raio, sem login e sem dado de contato.

export const RAIOS_VITRINE = [10, 25, 50, 100] as const;

export const AREAS_VITRINE: { valor: string; rotulo: string }[] = [
  { valor: "", rotulo: "Todas as áreas" },
  { valor: "empilhadeira", rotulo: "Empilhadeira e movimentação" },
  { valor: "producao", rotulo: "Produção e qualidade" },
  { valor: "logistica", rotulo: "Motoristas e logística" },
  { valor: "manutencao", rotulo: "Manutenção industrial" },
  { valor: "ferramentaria", rotulo: "Ferramentaria e usinagem" },
  { valor: "solda", rotulo: "Solda e caldeiraria" },
];

export type ProfissionalVitrine = {
  funcao: string;
  categoria: string;
  cidade: string;
  uf: string;
  distancia_km: number;
  experiencia_anos: number | null;
  disponibilidade: string;
  temperatura: string;
  turno: string | null;
  cnh: string | null;
  habilidades: string[] | null;
  cursos: string[] | null;
  atualizado_ha_dias: number;
};

export type RespostaVitrine =
  | { ok: true; cidade: { id: number; nome: string; uf: string }; raio: number; area: string; total: number; itens: ProfissionalVitrine[] }
  | { ok: false; erro: string };

export function limparCep(cep: string) {
  return (cep ?? "").replace(/\D/g, "").slice(0, 8);
}

export function mascaraCep(cep: string) {
  const d = limparCep(cep);
  return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d;
}

// Link do "Liberar contato": leva ao cadastro avisando dos 2 contatos grátis e,
// depois da conta criada, abre a busca já na mesma cidade, raio e área.
export function linkCadastroVitrine(p: { cidadeId: number; raio: number; area: string; funcao?: string; cidade?: string }) {
  const q = new URLSearchParams({ de: "vitrine", cidade: String(p.cidadeId), raio: String(p.raio) });
  if (p.area) q.set("area", p.area);
  if (p.funcao) q.set("funcao", p.funcao);
  if (p.cidade) q.set("onde", p.cidade);
  return `/cadastro?${q}`;
}

// Para onde a empresa vai depois de criar a conta vinda da vitrine: a busca na mesma cidade, raio e área.
export function destinoBuscaVitrine(p: { cidade?: string | number; raio?: string | number; area?: string }) {
  const cidade = String(p.cidade ?? "");
  const raio = String(p.raio ?? "");
  const q = new URLSearchParams();
  if (/^\d{7}$/.test(cidade)) q.set("cidade", cidade);
  if (/^\d{1,3}$/.test(raio)) q.set("raio", raio);
  if (p.area && AREAS_VITRINE.some((a) => a.valor && a.valor === p.area)) q.set("categoria", p.area);
  return `/app/busca${q.size ? `?${q}` : ""}`;
}
