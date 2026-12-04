import type { ReactNode } from "react";
import { Link } from "react-router";

interface CabecalhoProps {
  destino: string;
  children: ReactNode;
}

function Cabecalho({ destino, children }: CabecalhoProps) {
  return (
    <header className="bg-primary px-5 py-4 text-text-inverse sm:py-5">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6">
        <Link
          to={destino}
          className="shrink-0 text-xl font-extrabold tracking-[0.16em]"
          aria-label="CATEMP - página inicial"
        >
          CATEMP
        </Link>

        <nav
          aria-label="Navegação principal"
          className="flex items-center gap-4 text-sm font-semibold"
        >
          {children}
        </nav>
      </div>
    </header>
  );
}

export default Cabecalho;
