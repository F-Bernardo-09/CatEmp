import type { ReactNode } from "react";
import { Link, NavLink } from "react-router";

import { useLojaDoUsuario } from "../../hooks/useLojaDoUsuario";
import BotaoSair from "./BotaoSair";

const links = [
  { to: "/painel", label: "Início", exato: true },
  { to: "/painel/itens", label: "Itens", exato: false },
  { to: "/painel/categorias", label: "Categorias", exato: false },
  { to: "/painel/temas", label: "Temas", exato: false },
  { to: "/painel/loja", label: "Perfil da loja", exato: false },
];

interface LayoutPainelProps {
  children: ReactNode;
}

function LayoutPainel({ children }: LayoutPainelProps) {
  const { loja } = useLojaDoUsuario();

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3 sm:px-8">
          <Link
            to="/painel"
            className="text-lg font-bold tracking-wider text-primary"
          >
            CATEMP{" "}
            <span className="text-xs font-normal uppercase text-text-secondary">
              Painel
            </span>
          </Link>

          {/* No celular vai para uma segunda linha, com rolagem horizontal. */}
          <nav
            aria-label="Navegação do painel"
            className="order-last -mx-1 flex w-full gap-1 overflow-x-auto px-1 text-sm font-medium md:order-none md:mx-0 md:w-auto md:px-0"
          >
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.exato}
                className="nav-link"
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-4">
            {loja?.slug && (
              <Link
                to={`/${loja.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden text-xs font-medium text-primary hover:underline sm:inline"
              >
                Ver loja ({loja.slug}) ↗
                <span className="sr-only"> (abre em nova aba)</span>
              </Link>
            )}
            <BotaoSair />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-8">
        {children}
      </main>
    </div>
  );
}

export default LayoutPainel;
