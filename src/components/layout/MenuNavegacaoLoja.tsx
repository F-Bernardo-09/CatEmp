import { Link, useLocation } from "react-router";

import {
  IconeBusca,
  IconeCarrinho,
  IconeCasa,
  IconePerfil,
} from "../ui/icones";

interface MenuNavegacaoLojaProps {
  slug: string;
  cabecalhoVisivel: boolean;
}

function MenuNavegacaoLoja({
  slug,
  cabecalhoVisivel,
}: MenuNavegacaoLojaProps) {
  const location = useLocation();
  const rotaPrincipal = `/${slug}`;
  const rotaBusca = `${rotaPrincipal}/buscar`;
  const rotaCarrinho = `${rotaPrincipal}/carrinho`;
  const rotaPerfil = `${rotaPrincipal}/perfil`;

  const itemAtivo =
    location.pathname === rotaPrincipal
      ? "principal"
      : location.pathname === rotaBusca
        ? "busca"
        : location.pathname === rotaCarrinho
          ? "carrinho"
          : location.pathname === rotaPerfil
            ? "perfil"
            : null;

  const itens = [
    {
      id: "principal",
      rotulo: "Principal",
      destino: rotaPrincipal,
      Icone: IconeCasa,
    },
    {
      id: "busca",
      rotulo: "Busca",
      destino: rotaBusca,
      Icone: IconeBusca,
    },
    {
      id: "carrinho",
      rotulo: "Carrinho",
      destino: rotaCarrinho,
      Icone: IconeCarrinho,
    },
    {
      id: "perfil",
      rotulo: "Perfil",
      destino: rotaPerfil,
      Icone: IconePerfil,
    },
  ];

  return (
    <nav
      aria-label="Navegação da loja"
      className="site-menu-loja"
      data-header-visible={cabecalhoVisivel}
    >
      <div className="site-menu-loja-inner">
        {itens.map(({ id, rotulo, destino, Icone }) => (
          <Link
            key={id}
            to={destino}
            className="site-menu-loja-link"
            aria-current={itemAtivo === id ? "page" : undefined}
          >
            <span className="site-menu-loja-icon">
              <Icone
                className={`size-5 ${id === "carrinho" ? "-translate-x-[1px]" : ""}`}
              />
            </span>
            <span>{rotulo}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}

export default MenuNavegacaoLoja;
