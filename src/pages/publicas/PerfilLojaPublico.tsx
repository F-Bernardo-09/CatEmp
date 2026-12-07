import { Link, useOutletContext } from "react-router";

import type { Loja } from "../../schemas/loja";
import { criarUrlWhatsApp } from "../../lib/whatsapp";

function PerfilLojaPublico() {
  const loja = useOutletContext<Loja>();
  const endereco = [loja.bairro, loja.cidade, loja.estado]
    .filter(Boolean)
    .join(", ");
  const mensagemWhatsApp = `Olá! Encontrei a loja ${loja.nome_comercial} no CATEMP e gostaria de mais informações.`;
  const urlWhatsApp = criarUrlWhatsApp(loja.whatsapp, mensagemWhatsApp);

  return (
    <main className="flex-1">
      <div className="relative h-48 w-full overflow-hidden bg-surface sm:h-64">
        {loja.capa_url ? (
          <img
            src={loja.capa_url}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="h-full w-full bg-linear-to-br from-primary/10 to-surface" />
        )}
      </div>

      <div className="mx-auto max-w-6xl px-4 pb-12">
        <div className="-mt-10 mb-8 flex items-end gap-4">
          <div className="size-20 shrink-0 overflow-hidden rounded-full border-4 border-card bg-surface shadow-md">
            {loja.logo_url ? (
              <img
                src={loja.logo_url}
                alt={loja.nome_comercial}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-2xl font-bold text-text-secondary">
                {loja.nome_comercial.charAt(0).toUpperCase()}
              </div>
            )}
          </div>

          <div className="pb-1">
            <p className="page-eyebrow">Perfil da loja</p>
            <h1 className="page-title mt-0">{loja.nome_comercial}</h1>
          </div>
        </div>

        {loja.descricao && (
          <p className="mb-8 max-w-2xl whitespace-pre-line text-text-secondary">
            {loja.descricao}
          </p>
        )}

        <div className="grid gap-5 md:grid-cols-2">
          <section className="card p-5">
            <h2 className="section-title">Contato</h2>
            <ul className="mt-4 flex flex-col gap-3 text-sm">
              {loja.whatsapp && (
                <li>
                  <a
                    href={urlWhatsApp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-action"
                  >
                    WhatsApp
                  </a>
                </li>
              )}
              {loja.telefone && (
                <li>
                  <a href={`tel:${loja.telefone}`} className="link-action">
                    Telefone: {loja.telefone}
                  </a>
                </li>
              )}
              {loja.email && (
                <li>
                  <a href={`mailto:${loja.email}`} className="link-action">
                    E-mail: {loja.email}
                  </a>
                </li>
              )}
              {!loja.whatsapp && !loja.telefone && !loja.email && (
                <li className="text-text-secondary">
                  A loja não informou canais de contato.
                </li>
              )}
            </ul>
          </section>

          <section className="card p-5">
            <h2 className="section-title">Localização</h2>
            <p className="mt-4 text-sm text-text-secondary">
              {endereco || "A loja não informou sua localização."}
            </p>
          </section>
        </div>

        <Link
          to={`/${loja.slug}/buscar`}
          className="mt-6 inline-flex text-sm font-semibold text-primary hover:underline"
        >
          Ver produtos e serviços
        </Link>
      </div>
    </main>
  );
}

export default PerfilLojaPublico;
