import { useEffect, useRef, useState } from "react";
import { Link, useOutletContext } from "react-router";

import CarrosselDestaques from "../../components/catalogo/CarrosselDestaques";
import CardItemCatalogo from "../../components/catalogo/CardItemCatalogo";
import type { ItemDestaque } from "../../components/catalogo/types";
import Alerta from "../../components/ui/Alerta";
import Button from "../../components/ui/Button";
import EstadoPagina from "../../components/ui/EstadoPagina";
import { useCarrinho } from "../../hooks/useCarrinho";
import { supabase } from "../../lib/supabase";
import type { ItemCatalogoResumo } from "../../schemas/item";
import type { Loja } from "../../schemas/loja";
import {
  listarCategoriasPublicasDaLoja,
  listarItensCatalogoDaLoja,
} from "../../services/catalogo";

// TODO: trocar por um arquivo local em /public (hotlink externo é frágil).
const IMAGEM_DESTAQUE_PADRAO =
  "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1800&q=85";

function LojaHome() {
  const loja = useOutletContext<Loja>();
  const { adicionar } = useCarrinho();
  const [destaques, setDestaques] = useState<ItemDestaque[]>([]);
  const [itens, setItens] = useState<ItemCatalogoResumo[]>([]);
  const [categorias, setCategorias] = useState<
    { id: string; nome: string; slug: string }[]
  >([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [tentativa, setTentativa] = useState(0);
  const [erroCategorias, setErroCategorias] = useState("");
  const [tentativaCategorias, setTentativaCategorias] = useState(0);
  const [erroCarrinho, setErroCarrinho] = useState("");
  const [adicionado, setAdicionado] = useState("");
  const temporizadorAdicionado = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => window.clearTimeout(temporizadorAdicionado.current);
  }, []);

  useEffect(() => {
    let ativo = true;

    setDestaques([]);
    setItens([]);
    setErro("");
    setCarregando(true);

    async function carregar() {
      try {
        const [resDestaques, resItens] = await Promise.all([
          listarItensCatalogoDaLoja({
            lojaId: loja.id,
            apenasDestaques: true,
            limit: 6,
          }),
          listarItensCatalogoDaLoja({
            lojaId: loja.id,
            page: 1,
            limit: 24,
          }),
        ]);

        if (!ativo) return;

        setDestaques(
          resDestaques.itens.map((item) => ({
            id: item.id,
            titulo: item.titulo,
            imagemUrl: item.foto_url || IMAGEM_DESTAQUE_PADRAO,
            link: `/${loja.slug}/item/${item.codigo_publico}`,
          })),
        );
        setItens(resItens.itens);
      } catch (erroCarregamento) {
        console.error("Erro ao carregar catálogo:", erroCarregamento);
        if (ativo) {
          setErro(
            erroCarregamento instanceof Error
              ? erroCarregamento.message
              : "Não foi possível carregar a loja.",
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
  }, [loja, tentativa]);

  useEffect(() => {
    let ativo = true;
    setErroCategorias("");

    listarCategoriasPublicasDaLoja(loja.id)
      .then((resultado) => {
        if (ativo) setCategorias(resultado);
      })
      .catch((erroCarregamento: unknown) => {
        console.error("Erro ao carregar categorias da loja:", erroCarregamento);
        if (ativo) {
          setErroCategorias(
            erroCarregamento instanceof Error
              ? erroCarregamento.message
              : "Não foi possível carregar as categorias.",
          );
        }
      });

    return () => {
      ativo = false;
    };
  }, [loja.id, tentativaCategorias]);

  async function adicionarAoCarrinho(item: ItemCatalogoResumo) {
    setErroCarrinho("");

    const { data, error } = await supabase
      .from("itens")
      .select("preco_reposicao")
      .eq("id", item.id)
      .single();

    if (error) {
      console.error("Erro ao buscar preço de reposição:", error);
      setErroCarrinho(
        "Não foi possível adicionar o item ao carrinho. Tente novamente.",
      );
      return;
    }

    adicionar({
      itemId: item.id,
      lojaId: loja.id,
      lojaSlug: loja.slug,
      lojaNome: loja.nome_comercial,
      lojaWhatsapp: loja.whatsapp,
      titulo: item.titulo,
      tipo: item.tipo,
      modalidade: item.modalidade,
      precoBase: item.preco_base,
      precoReposicao: Number(data.preco_reposicao),
      fotoUrl: item.foto_url,
    });

    setAdicionado(item.id);
    window.clearTimeout(temporizadorAdicionado.current);
    temporizadorAdicionado.current = window.setTimeout(
      () => setAdicionado(""),
      1800,
    );
  }

  if (carregando) {
    return <EstadoPagina tipo="carregando" mensagem="Carregando catálogo..." />;
  }

  if (erro) {
    return (
      <EstadoPagina
        tipo="erro"
        titulo="Não foi possível carregar o catálogo"
        mensagem={erro}
        acao={{
          rotulo: "Tentar novamente",
          onClick: () => setTentativa((atual) => atual + 1),
        }}
      />
    );
  }

  return (
    <main className="page-body">
      {categorias.length > 0 && (
        <section>
          <h2 className="section-title mb-4">Categorias</h2>
          <div className="flex flex-wrap gap-2">
            {categorias.map((categoria) => (
              <Link
                key={categoria.id}
                to={`/${loja.slug}/buscar?categoria=${encodeURIComponent(
                  categoria.nome,
                )}`}
                className="chip"
              >
                {categoria.nome}
              </Link>
            ))}
          </div>
        </section>
      )}

      {erroCategorias && (
        <Alerta
          tipo="aviso"
          papel="alert"
          acao={{
            rotulo: "Tentar novamente",
            onClick: () => setTentativaCategorias((atual) => atual + 1),
          }}
        >
          Não foi possível carregar as categorias: {erroCategorias}
        </Alerta>
      )}

      {destaques.length > 0 && (
        <section>
          <h2 className="section-title mb-4 text-xl">Destaques</h2>
          <CarrosselDestaques itens={destaques} />
        </section>
      )}

      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <h1 className="section-title text-xl">Catálogo da loja</h1>
          <Link
            to={`/${loja.slug}/buscar`}
            className="text-sm font-semibold text-primary hover:underline"
          >
            Buscar com filtros →
          </Link>
        </div>

        {erroCarrinho && <Alerta className="mb-4">{erroCarrinho}</Alerta>}

        {itens.length === 0 ? (
          <div className="empty-state">
            Nenhum item disponível nesta loja no momento.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {itens.map((item) => (
              <CardItemCatalogo
                key={item.id}
                item={item}
                slug={loja.slug}
                acao={
                  <Button
                    tamanho="sm"
                    aria-live="polite"
                    onClick={() => void adicionarAoCarrinho(item)}
                  >
                    {adicionado === item.id ? "Adicionado" : "Adicionar"}
                  </Button>
                }
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default LojaHome;
