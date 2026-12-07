import { Link } from "react-router";

import type { Loja } from "../../schemas/loja";

interface CabecalhoMarcaLojaProps {
  loja: Loja | null;
  slug: string;
  visivel: boolean;
}

function CabecalhoMarcaLoja({
  loja,
  slug,
  visivel,
}: CabecalhoMarcaLojaProps) {
  return (
    <header className="site-header-loja" data-header-hidden={!visivel}>
      <div className="site-header-loja-inner">
        <Link
          to={`/${slug}`}
          className="flex min-w-0 items-center gap-3 text-lg font-bold tracking-tight transition-opacity hover:opacity-80"
          aria-label={
            loja
              ? `${loja.nome_comercial} - página inicial`
              : "Página inicial da loja"
          }
        >
          {loja?.logo_url && (
            <img
              src={loja.logo_url}
              alt=""
              className="size-10 shrink-0 rounded-full border border-border object-cover shadow-sm"
            />
          )}

          {loja && <span className="truncate">{loja.nome_comercial}</span>}
        </Link>
      </div>
    </header>
  );
}

export default CabecalhoMarcaLoja;
