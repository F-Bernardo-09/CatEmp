import type { ReactNode } from "react";
import { Link } from "react-router";

interface CabecalhoProps {
  destino: string;
  children: ReactNode;
}

function Cabecalho({ destino, children }: CabecalhoProps) {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link
          to={destino}
          className="shrink-0 text-xl font-extrabold tracking-[0.16em]"
          aria-label="CATEMP - página inicial"
        >
          CATEMP
        </Link>

        <nav aria-label="Navegação principal" className="site-nav">
          {children}
        </nav>
      </div>
    </header>
  );
}

export default Cabecalho;
