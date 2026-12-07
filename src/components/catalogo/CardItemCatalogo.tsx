import type { ReactNode } from "react";
import { Link } from "react-router";

import { formatarPreco, rotuloModalidade } from "../../lib/formatar";
import type { ItemCatalogoResumo } from "../../schemas/item";

interface CardItemCatalogoProps {
  item: ItemCatalogoResumo;
  slug: string;
  acao?: ReactNode;
}

function CardItemCatalogo({ item, slug, acao }: CardItemCatalogoProps) {
  return (
    <article className="card flex flex-col overflow-hidden p-0 shadow-sm transition hover:shadow-md">
      <Link
        to={`/${slug}/item/${item.codigo_publico}`}
        className="block flex-1"
      >
        <div className="h-56 overflow-hidden bg-surface">
          {item.foto_url ? (
            <img
              src={item.foto_url}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-text-secondary">
              Sem imagem
            </div>
          )}
        </div>

        <div className="space-y-3 p-4 pb-2">
          <span className="text-xs font-medium uppercase text-primary">
            {rotuloModalidade(item.modalidade)}
          </span>

          <div>
            <h3 className="text-lg font-semibold text-text">{item.titulo}</h3>
            <p className="mt-1 line-clamp-2 text-sm text-text-secondary">
              {item.descricao}
            </p>
          </div>
        </div>
      </Link>

      <div className="flex items-center justify-between gap-3 p-4 pt-2">
        <strong className="text-base font-semibold text-text">
          {item.tipo === "servico" && "A partir de "}
          {formatarPreco(item.preco_base)}
        </strong>
        {acao}
      </div>
    </article>
  );
}

export default CardItemCatalogo;
