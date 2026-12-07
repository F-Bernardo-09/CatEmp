import { useEffect, useState } from "react";
import { Link, useOutletContext, useParams } from "react-router";

import EstadoPagina from "../../components/ui/EstadoPagina";
import { classesBotao } from "../../components/ui/classesBotao";
import {
  formatarPreco,
  rotuloModalidade,
  rotuloTipo,
} from "../../lib/formatar";
import { criarUrlWhatsApp } from "../../lib/whatsapp";
import type { ItemPublico } from "../../schemas/item";
import type { Loja } from "../../schemas/loja";
import { buscarItemPublicoPorCodigoOuId } from "../../services/catalogo";

function DetalheItem() {
  const { codigo } = useParams<{ slug: string; codigo: string }>();
  const loja = useOutletContext<Loja>();
  const [item, setItem] = useState<ItemPublico | null>(null);
  const [fotoAtiva, setFotoAtiva] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [naoEncontrado, setNaoEncontrado] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    let ativo = true;

    setItem(null);
    setNaoEncontrado(false);
    setErro("");
    setFotoAtiva(0);

    if (!codigo) {
      setNaoEncontrado(true);
      setCarregando(false);
      return;
    }

    const codigoItem = codigo;
    setCarregando(true);

    async function carregar() {
      try {
        const itemEncontrado = await buscarItemPublicoPorCodigoOuId(
          codigoItem,
          loja.id,
        );
        if (!ativo) return;

        if (!itemEncontrado) {
          setNaoEncontrado(true);
          return;
        }

        setItem(itemEncontrado);
      } catch (erroCarregamento) {
        console.error("Erro ao carregar item:", erroCarregamento);
        if (ativo) {
          setErro(
            erroCarregamento instanceof Error
              ? erroCarregamento.message
              : "Não foi possível carregar o item.",
          );
        }
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    void carregar();

    return () => {
      ativo = false;
    };
  }, [loja.id, codigo]);

  if (carregando) {
    return <EstadoPagina tipo="carregando" mensagem="Carregando item..." />;
  }

  // O erro vem antes do "não encontrado": uma falha de rede não é um 404.
  if (erro) {
    return (
      <EstadoPagina
        tipo="erro"
        titulo="Não foi possível carregar o item"
        mensagem={erro}
      />
    );
  }

  if (naoEncontrado || !item) {
    return (
      <EstadoPagina
        tipo="naoEncontrada"
        titulo="Item não encontrado"
        mensagem="O item que você busca não está disponível nesta loja."
      />
    );
  }

  const fotoExibida = item.fotos[fotoAtiva];
  const urlWhatsApp = criarUrlWhatsApp(
    loja.whatsapp,
    `Olá! Vim pela loja ${loja.nome_comercial} no CATEMP e gostaria de informações sobre o item *${item.titulo}* (cód. ${item.codigo_publico}).`,
  );

  return (
    <main className="page-body">
        <nav
          aria-label="Caminho"
          className="flex items-center gap-2 text-sm text-text-secondary"
        >
          <Link to={`/${loja.slug}`} className="hover:text-primary">
            {loja.nome_comercial}
          </Link>
          <span aria-hidden="true">/</span>
          <Link to={`/${loja.slug}/buscar`} className="hover:text-primary">
            Catálogo
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="font-medium text-text">
            {item.titulo}
          </span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
          {/* Galeria de fotos */}
          <section aria-label="Fotos do item">
            <div className="overflow-hidden rounded-card border border-border bg-surface">
              {fotoExibida ? (
                <img
                  src={fotoExibida.url}
                  alt={fotoExibida.texto_alternativo || item.titulo}
                  className="h-full max-h-96 w-full object-cover"
                />
              ) : (
                <div className="flex h-64 items-center justify-center text-sm text-text-secondary">
                  Sem imagem
                </div>
              )}
            </div>

            {item.fotos.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {item.fotos.map((foto, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setFotoAtiva(index)}
                    className={[
                      "size-16 shrink-0 overflow-hidden rounded-card border-2 transition-colors",
                      fotoAtiva === index
                        ? "border-primary"
                        : "border-border hover:border-text-secondary",
                    ].join(" ")}
                    aria-label={`Ver foto ${index + 1}`}
                    aria-pressed={fotoAtiva === index}
                  >
                    <img
                      src={foto.url}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Informações do item */}
          <section className="flex flex-col gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="badge">
                  {rotuloModalidade(item.modalidade)}
                </span>
                {item.tipo && (
                  <span className="badge">{rotuloTipo(item.tipo)}</span>
                )}
              </div>

              <h1 className="mt-2 text-3xl font-bold text-text">
                {item.titulo}
              </h1>

              <p className="mt-1 text-2xl font-bold text-primary">
                <span className="block text-sm font-medium">
                  {item.tipo === "servico" ? "Preço mínimo" : "Preço fixo"}
                </span>
                {item.tipo === "servico" && "A partir de "}
                {formatarPreco(item.preco_base)}
              </p>
            </div>

            {item.descricao && (
              <p className="whitespace-pre-line text-sm leading-relaxed text-text-secondary">
                {item.descricao}
              </p>
            )}

            {item.categorias.length > 0 && (
              <div>
                <h2 className="mb-2 text-sm font-semibold text-text">Tags</h2>
                <div className="flex flex-wrap gap-2">
                  {item.categorias.map((cat) => (
                    <span key={cat} className="tag">
                      {cat}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {loja.whatsapp && (
              <div className="mt-2 flex flex-col gap-2">
                <a
                  href={urlWhatsApp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={classesBotao({
                    variante: "whatsapp",
                    larguraTotal: true,
                  })}
                >
                  Solicitar informações via WhatsApp
                  <span className="sr-only"> (abre em nova aba)</span>
                </a>
                <p className="text-center text-xs text-text-secondary">
                  A negociação, disponibilidade e confirmação são tratadas
                  diretamente com {loja.nome_comercial}.
                </p>
              </div>
            )}
          </section>
        </div>
    </main>
  );
}

export default DetalheItem;
