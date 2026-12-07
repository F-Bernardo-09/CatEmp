import type { ButtonHTMLAttributes } from "react";

import { classesBotao, type OpcoesBotao } from "./classesBotao";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & OpcoesBotao;

function Button({
  variante,
  tamanho,
  larguraTotal,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={classesBotao({ variante, tamanho, larguraTotal, className })}
      {...props}
    />
  );
}

export default Button;
