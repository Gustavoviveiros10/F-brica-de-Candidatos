// Traduz os códigos lançados pelas funções do banco em mensagens para a tela.
const MENSAGENS: Record<string, string> = {
  NAO_AUTENTICADO: "Sua sessão expirou. Entre de novo.",
  JA_VINCULADO: "Seu usuário já está ligado a uma empresa.",
  CNPJ_INVALIDO: "CNPJ inválido. Confira os 14 números.",
  CNPJ_JA_CADASTRADO: "Esse CNPJ já está cadastrado com outro e-mail. Saia e entre com o e-mail do primeiro cadastro, ou fale com a Fábrica de Candidatos para liberar.",
  SEM_EMPRESA: "Complete o cadastro da empresa para liberar contatos.",
  EMPRESA_BLOQUEADA: "A conta da empresa está bloqueada. Fale com o suporte.",
  CANDIDATO_INDISPONIVEL: "Esse candidato não está mais disponível.",
  SO_ADMIN_DA_EMPRESA: "Só o administrador da empresa pode mudar esses dados.",
  SEM_CREDITOS: "Seus créditos acabaram. Veja os pacotes em Créditos para continuar liberando.",
  SO_ADMIN: "Só administradores da Fábrica podem fazer isso.",
  JUSTIFICATIVA_OBRIGATORIA: "Escreva o motivo. Ele aparece no extrato da empresa.",
  PLANO_INVALIDO: "Esse plano não existe ou está desativado.",
  STATUS_INVALIDO: "Status inválido.",
  EMPRESA_NAO_ENCONTRADA: "Empresa não encontrada.",
  METODO_INVALIDO: "Escolha como a empresa pagou: Pix, boleto ou cartão.",
  VALOR_INVALIDO: "Confira o valor recebido.",
  CANDIDATO_NAO_ENCONTRADO: "Candidato não encontrado.",
  saldo_creditos_check: "O saldo não pode ficar negativo. Tire no máximo o que a empresa tem.",
};

export function mensagemErro(e: { message?: string } | null | undefined, padrao = "Algo deu errado. Tente de novo.") {
  const msg = e?.message ?? "";
  const codigo = Object.keys(MENSAGENS).find((c) => msg.includes(c));
  return codigo ? MENSAGENS[codigo] : padrao;
}
