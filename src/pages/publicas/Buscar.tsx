import { useEffect, useRef, useState } from "react";
import { Link, useOutletContext, useSearchParams } from "react-router";

import CardItemCatalogo from "../../components/catalogo/CardItemCatalogo";
import Alerta from "../../components/ui/Alerta";
import Button from "../../components/ui/Button";
import type { ItemCatalogoResumo } from "../../schemas/item";
import type { Loja } from "../../schemas/loja";
import {
  listarCategoriasPublicasDaLoja,
  listarItensCatalogoDaLoja,
} from "../../services/catalogo";

function Buscar() {
  const loja = useOutletContext<Loja>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [itens, setItens] = useState<ItemCatalogoResumo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [carregandoMais, setCarregandoMais] = useState(false);
  const [temMais, setTemMais] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [categorias, setCategorias] = useState<
    { id: string; nome: string; slug: string }[]
  >([]);
  const [erroCategorias, setErroCategorias] = useState("");
  const [erroItens, setErroItens] = useState("");
  const [paginaComErro, setPaginaComErro] = useState<number | null>(null);
  const [tentativaCategorias, setTentativaCategorias] = useState(0);
  const requisicaoItens = useRef(0);

  const modalidade =
    searchParams.get("modalidade") === "venda"
      ? "venda"
      : searchParams.get("modalidade") === "aluguel"
        ? "aluguel"
        : undefined;
  const categoria = searchParams.get("categoria") ?? "";
  const busca = searchParams.get("q") ?? "";

  useEffect(() => {
    let ativa = true;
    setErroCategorias("");
    void listarCategoriasPublicasDaLoja(loja.id)
      .then((resultado) => {
        if (ativa) setCategorias(resultado);
      })
      .catch((erro: unknown) => {
        console.error("Erro ao carregar categorias da busca:", erro);
        if (ativa) {
          setCategorias([]);
          setErroCategorias(
            erro instanceof Error
              ? erro.message
              : "Não foi possível carregar as categorias.",
          );
        }
      });

    return () => {
      ativa = false;
    };
  }, [loja.id, tentativaCategorias]);

  async function carregarItens(
    proximaPagina = 1,
    idRequisicao = requisicaoItens.current,
  ) {
    if (!loja) return;

    if (proximaPagina === 1) {
      setCarregando(true);
      setErroItens("");
      setPaginaComErro(null);
    } else {
      setCarregandoMais(true);
    }

    try {
      const resposta = await listarItensCatalogoDaLoja({
        lojaId: loja.id,
        modalidade,
        categoria: categoria || undefined,
        busca: busca || undefined,
        page: proximaPagina,
        limit: 12,
      });

      if (idRequisicao !== requisicaoItens.current) return;
      setItens((atual) =>
        proximaPagina === 1 ? resposta.itens : [...atual, ...resposta.itens],
      );
      setTemMais(resposta.temMais);
      setPagina(proximaPagina);
      setErroItens("");
      setPaginaComErro(null);
    } catch (erro) {
      console.error("Erro ao carregar itens da busca:", erro);
      if (idRequisicao === requisicaoItens.current) {
        setErroItens(
          erro instanceof Error
            ? erro.message
            : "Não foi possível carregar os itens.",
        );
        setPaginaComErro(proximaPagina);
      }
    } finally {
      if (idRequisicao === requisicaoItens.current) {
        setCarregando(false);
        setCarregandoMais(false);
      }
    }
  }

  useEffect(() => {
    const idRequisicao = ++requisicaoItens.current;
    setPagina(1);
    setItens([]);
    setTemMais(false);
    setErroItens("");
    setPaginaComErro(null);
    setCarregando(true);
    void carregarItens(1, idRequisicao);
  }, [loja, modalidade, categoria, busca]);

  function alterarFiltro(
    chave: "modalidade" | "categoria" | "q",
    valor: string,
  ) {
    const params = new URLSearchParams(searchParams);

    if (valor) {
      params.set(chave, valor);
    } else {
      params.delete(chave);
    }

    setSearchParams(params);
  }

  return (
    <main className="page-body">
        <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <nav
              aria-label="Trilha de navegação"
              className="text-xs text-text-secondary"
            >
              <Link to={`/${loja.slug}`} className="hover:text-primary">
                {loja.nome_comercial}
              </Link>{" "}
              / <span>Busca</span>
            </nav>
            <h1 className="page-title">Buscar produtos e serviços</h1>
          </div>

          <section aria-labelledby="filtro-modalidade">
            <h2
              id="filtro-modalidade"
              className="mb-2 text-sm font-semibold text-text"
            >
              Modalidade
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={!modalidade}
                onClick={() => alterarFiltro("modalidade", "")}
                className="chip"
              >
                Todas
              </button>
              {(["aluguel", "venda"] as const).map((tipo) => (
                <button
                  key={tipo}
                  type="button"
                  aria-pressed={modalidade === tipo}
                  onClick={() => alterarFiltro("modalidade", tipo)}
                  className="chip"
                >
                  {tipo === "aluguel" ? "Aluguel" : "Venda"}
                </button>
              ))}
            </div>
          </section>
        </header>

        <section className="card p-4">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="form-field">
              <span className="form-label">Buscar na loja</span>
              <input
                className="form-control"
                value={busca}
                onChange={(evento) => alterarFiltro("q", evento.target.value)}
                placeholder="Ex.: vaso, mesa, bolo..."
              />
            </label>

            <label className="form-field">
              <span className="form-label">Tags</span>
              <select
                className="form-control"
                value={categoria}
                onChange={(evento) =>
                  alterarFiltro("categoria", evento.target.value)
                }
              >
                <option value="">Todas as tags</option>
                {categorias.map((cat) => (
                  <option key={cat.id} value={cat.nome}>
                    {cat.nome}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        {erroCategorias && (
          <Alerta
            tipo="aviso"
            papel="alert"
            acao={{
              rotulo: "Tentar novamente",
              onClick: () =>
                setTentativaCategorias((tentativa) => tentativa + 1),
            }}
          >
            Não foi possível carregar as categorias: {erroCategorias}
          </Alerta>
        )}

        {erroItens && (
          <Alerta
            acao={{
              rotulo: "Tentar novamente",
              onClick: () => {
                if (loja) {
                  void carregarItens(
                    paginaComErro ?? 1,
                    requisicaoItens.current,
                  );
                }
              },
            }}
          >
            Não foi possível carregar os itens: {erroItens}
          </Alerta>
        )}

        {carregando ? (
          <div role="status" className="page-state">
            Carregando itens da loja...
          </div>
        ) : erroItens && itens.length === 0 ? null : itens.length === 0 ? (
          <div className="empty-state">
            Nenhum item encontrado nesta loja para os filtros atuais.
          </div>
        ) : (
          <>
            <h2 className="sr-only">Resultados</h2>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {itens.map((item) => (
                <CardItemCatalogo
                  key={item.id}
                  item={item}
                  slug={loja.slug}
                />
              ))}
            </div>

            {temMais && !erroItens && (
              <div className="flex justify-center">
                <Button
                  variante="secundario"
                  onClick={() => {
                    void carregarItens(pagina + 1, requisicaoItens.current);
                  }}
                  disabled={carregandoMais}
                >
                  {carregandoMais ? "Carregando..." : "Carregar mais"}
                </Button>
              </div>
            )}
          </>
        )}
    </main>
  );
}

export default Buscar;
