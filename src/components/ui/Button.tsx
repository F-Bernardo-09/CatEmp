import type { ButtonHTMLAttributes } from "react";

const variantes = {
  primario: "bg-primary text-text-inverse hover:bg-primary-hover",
  contorno: "border border-text-inverse/30 text-text-inverse hover:bg-white/10",
  secundario: "border border-border text-text hover:bg-surface",
  perigo: "bg-red-700 text-white hover:bg-red-800",
};

const tamanhos = {
  sm: "px-4 py-2",
  md: "px-6 py-3",
};

type BotaoProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variante?: keyof typeof variantes;
  tamanho?: keyof typeof tamanhos;
  larguraTotal?: boolean;
};

function Button({
  children,
  className = "",
  variante = "primario",
  tamanho = "md",
  larguraTotal = true,
  ...props
}: BotaoProps) {
  return (
    <button
      className={`
        rounded-button text-sm font-semibold transition-colors
        disabled:cursor-not-allowed disabled:opacity-50
        ${variantes[variante]}
        ${tamanhos[tamanho]}
        ${larguraTotal ? "w-full" : ""}
        ${className}
      `}
      {...props}
    >
      {children}
    </button>
  );
}

export default Button;
