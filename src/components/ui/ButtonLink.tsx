import { Link, type LinkProps } from "react-router";

import { classesBotao, type OpcoesBotao } from "./classesBotao";

type ButtonLinkProps = Omit<LinkProps, "className"> & OpcoesBotao;

function ButtonLink({
  variante,
  tamanho,
  larguraTotal,
  className,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={classesBotao({ variante, tamanho, larguraTotal, className })}
      {...props}
    />
  );
}

export default ButtonLink;
