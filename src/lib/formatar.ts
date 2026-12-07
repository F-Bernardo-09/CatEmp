const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatarPreco(valor: number): string {
  return formatadorMoeda.format(valor);
}

export function rotuloModalidade(modalidade: string): string {
  if (modalidade === "aluguel") return "Aluguel";
  if (modalidade === "venda") return "Venda";
  return modalidade;
}

export function rotuloTipo(tipo: string): string {
  if (tipo === "servico") return "Serviço";
  if (tipo === "produto") return "Produto";
  return tipo;
}
