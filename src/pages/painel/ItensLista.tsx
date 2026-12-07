import { useEffect, useRef, useState } from "react";

import LayoutPainel from "../../components/layout/LayoutPainel";
import Alerta from "../../components/ui/Alerta";
import Button from "../../components/ui/Button";
import ButtonLink from "../../components/ui/ButtonLink";
import ModalConfirmacao from "../../components/ui/ModalConfirmacao";
import { formatarPreco } from "../../lib/formatar";
import type {
  ItemListaResumo,
  ItemModalidade,
  ItemSituacao,
} from "../../schemas/item";
import {
  alterarSituacaoItem,
  excluirItem,
  listarItensDaLoja,
} from "../../services/itens";

const modalidades: Array<{ value: ItemModalidade | ""; label: string }> = [
  { value: "", label: "Todas" },
  { value: "aluguel", label: "Aluguel" },
  { value: "venda", label: "Venda" },
];

const situacoes: Array<{ value: ItemSituacao | ""; label: string }> = [
  { value: "", label: "Todos" },
  { value: "rascunho", label: "Rascunho" },
  { value: "publicado", label: "Publicado" },
  { value: "arquivado", label: "Arquivado" },
];

function rotuloSituacao(situacao: ItemSituacao): string {
  return situacoes.find((opcao) => opcao.value === situacao)?.label ?? situacao;
}

function ItensLista() {
  const [itens, setItens] = useState<ItemListaResumo[]>([]);
  const [modalidade, setModalidade] = useState<ItemModalidade | "">("");
  const [situacao, setSituacao] = useState<ItemSituacao | "">("");
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [itemParaExcluir, setItemParaExcluir] =
    useState<ItemListaResumo | null>(null);
  const [excluindo, setExcluindo] = useState(false);
  const [erroExclusao, setErroExclusao] = useState("");
  const requisicao = useRef(0);

  async function carregarItens() {
    const idRequisicao = ++requisicao.current;

    setCarregando(true);
    setErro("");

    try {
      const resultado = await listarItensDaLoja({
        modalidade: modalidade || undefined,
        situacao: situacao || undefined,
        busca: busca.trim() || undefined,
      });

      // Descarta respostas antigas (ex.: digitação rápida na busca).
      if (idRequisicao !== requisicao.current) return;
      setItens(resultado);
    } catch (erroCarregamento) {
      console.error("Erro ao carregar itens:", erroCarregamento);
      if (idRequisicao === requisicao.current) {
        setErro(
          erroCarregamento instanceof Error
            ? erroCarregamento.message
            : "Não foi possível carregar os itens.",
        );
      }
    } finally {
      if (idRequisicao === requisicao.current) setCarregando(false);
    }
  }

  useEffect(() => {
    void carregarItens();
  }, [modalidade, situacao, busca]);

  async function mudarSituacao(itemId: string, novaSituacao: ItemSituacao) {
    try {
      await alterarSituacaoItem(itemId, novaSituacao);
      await carregarItens();
    } catch (erroSituacao) {
      console.error("Erro ao alterar situação do item:", erroSituacao);
      setErro("Não foi possível alterar a situação do item. Tente novamente.");
    }
  }

  function abrirExclusao(item: ItemListaResumo) {
    setErroExclusao("");
    setItemParaExcluir(item);
  }

  async function confirmarExclusao() {
    if (!itemParaExcluir) return;

    setExcluindo(true);
    setErroExclusao("");

    try {
      await excluirItem(itemParaExcluir.id);
    } catch (erroOperacao) {
      console.error("Erro ao excluir item:", erroOperacao);
      setErroExclusao("Não foi possível excluir o item. Tente novamente.");
      setExcluindo(false);
      return;
    }

    setExcluindo(false);
    setItemParaExcluir(null);
    await carregarItens();
  }

  return (
    <LayoutPainel>
      <div className="flex flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="page-eyebrow">Painel da loja</p>
            <h1 className="page-title">Itens do catálogo</h1>
          </div>

          <ButtonLink to="/painel/itens/novo">Novo item</ButtonLink>
        </header>

        <section className="card p-4">
          <div className="grid gap-4 md:grid-cols-[1.5fr_1fr_1fr]">
            <label className="form-field">
              <span className="form-label">Buscar por nome</span>
              <input
                className="form-control"
                value={busca}
                onChange={(evento) => setBusca(evento.target.value)}
                placeholder="Ex.: vaso, mesa..."
              />
            </label>

            <label className="form-field">
              <span className="form-label">Modalidade</span>
              <select
                className="form-control"
                value={modalidade}
                onChange={(evento) =>
                  setModalidade(evento.target.value as ItemModalidade | "")
                }
              >
                {modalidades.map((opcao) => (
                  <option key={opcao.value || "todas"} value={opcao.value}>
                    {opcao.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              <span className="form-label">Status</span>
              <select
                className="form-control"
                value={situacao}
                onChange={(evento) =>
                  setSituacao(evento.target.value as ItemSituacao | "")
                }
              >
                {situacoes.map((opcao) => (
                  <option key={opcao.value || "todos"} value={opcao.value}>
                    {opcao.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        {erro && <Alerta>{erro}</Alerta>}

        {carregando ? (
          <p role="status" className="text-sm text-text-secondary">
            Carregando itens...
          </p>
        ) : itens.length === 0 ? (
          <div className="empty-state">
            Nenhum item encontrado com os filtros atuais.
          </div>
        ) : (
          <div className="grid gap-4">
            {itens.map((item) => (
              <article
                key={item.id}
                className="card flex flex-col gap-4 p-4 md:flex-row md:items-center"
              >
                <div className="h-24 w-full overflow-hidden rounded-card border border-border bg-surface md:w-32">
                  {item.foto_url ? (
                    <img
                      src={item.foto_url}
                      alt={item.titulo}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-text-secondary">
                      Sem imagem
                    </div>
                  )}
                </div>

                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold text-text">
                      {item.titulo}
                    </h2>
                    <span className="badge">{item.modalidade}</span>
                    <span className="badge">
                      {rotuloSituacao(item.situacao)}
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-text-secondary">
                    {item.tipo === "servico"
                      ? "Preço mínimo: "
                      : "Preço fixo: "}
                    {formatarPreco(item.preco_base)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 md:justify-end">
                  <ButtonLink
                    to={`/painel/itens/${item.id}`}
                    variante="secundario"
                    tamanho="sm"
                  >
                    Editar
                  </ButtonLink>

                  {item.situacao !== "publicado" ? (
                    <Button
                      variante="secundario"
                      tamanho="sm"
                      onClick={() => void mudarSituacao(item.id, "publicado")}
                    >
                      Publicar
                    </Button>
                  ) : (
                    <Button
                      variante="secundario"
                      tamanho="sm"
                      onClick={() => void mudarSituacao(item.id, "arquivado")}
                    >
                      Arquivar
                    </Button>
                  )}

                  <Button
                    variante="perigoContorno"
                    tamanho="sm"
                    onClick={() => abrirExclusao(item)}
                  >
                    Excluir
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}

        <ModalConfirmacao
          aberto={itemParaExcluir !== null}
          titulo="Excluir item"
          textoConfirmar="Excluir"
          textoCarregando="Excluindo..."
          variante="perigo"
          carregando={excluindo}
          erro={erroExclusao}
          onConfirmar={() => void confirmarExclusao()}
          onCancelar={() => setItemParaExcluir(null)}
        >
          Deseja excluir <strong>{itemParaExcluir?.titulo}</strong>? A foto do
          item também será removida.
        </ModalConfirmacao>
      </div>
    </LayoutPainel>
  );
}

export default ItensLista;
