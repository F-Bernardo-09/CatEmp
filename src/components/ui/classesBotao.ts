const variantes = {
  primario: "btn-primary",
  secundario: "btn-secondary",
  perigo: "btn-danger",
  perigoContorno: "btn-danger-outline",
  whatsapp: "btn-whatsapp",
  contornoInverso: "btn-outline-inverse",
  perigoContornoInverso: "btn-danger-outline-inverse",
} as const;

const tamanhos = {
  sm: "btn-sm",
  md: "btn-md",
} as const;

export type VarianteBotao = keyof typeof variantes;
export type TamanhoBotao = keyof typeof tamanhos;

export interface OpcoesBotao {
  variante?: VarianteBotao;
  tamanho?: TamanhoBotao;
  larguraTotal?: boolean;
  className?: string;
}

export function classesBotao({
  variante = "primario",
  tamanho = "md",
  larguraTotal = false,
  className,
}: OpcoesBotao = {}): string {
  return [
    "btn",
    variantes[variante],
    tamanhos[tamanho],
    larguraTotal && "btn-block",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}
