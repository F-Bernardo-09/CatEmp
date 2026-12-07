import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router";

import LayoutPainel from "../../components/layout/LayoutPainel";
import Alerta from "../../components/ui/Alerta";
import Button from "../../components/ui/Button";
import ModalConfirmacao from "../../components/ui/ModalConfirmacao";
import { mensagemDoErro } from "../../lib/erros";
import type { Categoria, ModalidadeCategoria } from "../../schemas/categoria";
import {
  alterarSituacaoCategoria,
  atualizarCategoria,
  criarCategoria,
  excluirCategoria,
  listarCategorias,
} from "../../services/categorias";

const grupos: { modalidade: ModalidadeCategoria; titulo: string }[] = [
  { modalidade: "aluguel", titulo: "Aluguel" },
  { modalidade: "venda", titulo: "Venda" },
];

function Categorias() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [nome, setNome] = useState("");
  const [modalidade, setModalidade] = useState<ModalidadeCategoria>("aluguel");
  const [categoriaEditando, setCategoriaEditando] = useState<string | null>(
    null,
  );
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [erroFormulario, setErroFormulario] = useState("");
  const [categoriaParaExcluir, setCategoriaParaExcluir] =
    useState<Categoria | null>(null);
  const [excluindo, setExcluindo] = useState(false);
  const [erroExclusao, setErroExclusao] = useState("");

  // Só a carga inicial mostra "Carregando...". Depois a lista atualiza sem piscar.
  async function carregarCategorias() {
    setErro("");

    try {
      setCategorias(await listarCategorias());
    } catch (erroCarregamento) {
      console.error("Erro ao carregar categorias:", erroCarregamento);
      setErro(mensagemDoErro(erroCarregamento));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    void carregarCategorias();
  }, []);

  function limparFormulario() {
    setNome("");
    setModalidade("aluguel");
    setCategoriaEditando(null);
    setErroFormulario("");
  }

  function editar(categoria: Categoria) {
    setCategoriaEditando(categoria.id);
    setNome(categoria.nome);
    setModalidade(categoria.modalidade);
    setErroFormulario("");
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setSalvando(true);
    setErroFormulario("");

    try {
      if (categoriaEditando) {
        await atualizarCategoria(categoriaEditando, nome, modalidade);
      } else {
        await criarCategoria(nome, modalidade);
      }

      limparFormulario();
      await carregarCategorias();
    } catch (erroSalvamento) {
      console.error("Erro ao salvar categoria:", erroSalvamento);
      setErroFormulario(mensagemDoErro(erroSalvamento));
    } finally {
      setSalvando(false);
    }
  }

  async function alternarSituacao(categoria: Categoria) {
    setErro("");

    try {
      await alterarSituacaoCategoria(
        categoria.id,
        categoria.situacao === "ativa" ? "inativa" : "ativa",
      );
      await carregarCategorias();
    } catch (erroAtualizacao) {
      console.error("Erro ao alterar situação da categoria:", erroAtualizacao);
      setErro(mensagemDoErro(erroAtualizacao));
    }
  }

  function abrirExclusao(categoria: Categoria) {
    setErroExclusao("");
    setCategoriaParaExcluir(categoria);
  }

  async function confirmarExclusao() {
    if (!categoriaParaExcluir) return;

    setExcluindo(true);
    setErroExclusao("");

    try {
      await excluirCategoria(categoriaParaExcluir.id);
    } catch (erroOperacao) {
      console.error("Erro ao excluir categoria:", erroOperacao);
      setErroExclusao(
        "Não foi possível excluir. Verifique se há itens associados e tente novamente.",
      );
      setExcluindo(false);
      return;
    }

    if (categoriaEditando === categoriaParaExcluir.id) limparFormulario();
    setExcluindo(false);
    setCategoriaParaExcluir(null);
    await carregarCategorias();
  }

  return (
    <LayoutPainel>
      <div className="panel-page">
        <header className="page-header">
          <div>
            <p className="page-eyebrow">Painel da loja</p>
            <h1 className="page-title">Categorias</h1>
          </div>
          <Link to="/painel" className="link-muted">
            Voltar ao painel
          </Link>
        </header>

        {erro && <Alerta>{erro}</Alerta>}

        <form onSubmit={salvar} className="card flex flex-col gap-4">
          <h2 className="section-title">
            {categoriaEditando ? "Editar categoria" : "Adicionar categoria"}
          </h2>

          <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
            <label className="form-field">
              <span className="form-label">Nome</span>
              <input
                className="form-control"
                value={nome}
                onChange={(evento) => setNome(evento.target.value)}
                maxLength={60}
                required
              />
            </label>

            <label className="form-field">
              <span className="form-label">Modalidade</span>
              <select
                className="form-control"
                value={modalidade}
                onChange={(evento) => {
                  const valor = evento.target.value;
                  if (valor === "aluguel" || valor === "venda") {
                    setModalidade(valor);
                  }
                }}
              >
                <option value="aluguel">Aluguel</option>
                <option value="venda">Venda</option>
              </select>
            </label>
          </div>

          {erroFormulario && (
            <p role="alert" className="form-error">
              {erroFormulario}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <Button type="submit" disabled={salvando}>
              {salvando
                ? "Salvando..."
                : categoriaEditando
                  ? "Salvar alterações"
                  : "Adicionar"}
            </Button>
            {categoriaEditando && (
              <Button variante="secundario" onClick={limparFormulario}>
                Cancelar edição
              </Button>
            )}
          </div>
        </form>

        {carregando ? (
          <p role="status" className="text-sm text-text-secondary">
            Carregando categorias...
          </p>
        ) : (
          grupos.map((grupo) => {
            const categoriasDoGrupo = categorias.filter(
              (categoria) => categoria.modalidade === grupo.modalidade,
            );

            return (
              <section
                key={grupo.modalidade}
                aria-labelledby={`titulo-${grupo.modalidade}`}
              >
                <h2
                  id={`titulo-${grupo.modalidade}`}
                  className="section-title mb-3"
                >
                  {grupo.titulo}
                </h2>

                {categoriasDoGrupo.length === 0 ? (
                  <div className="empty-state">
                    Nenhuma categoria cadastrada.
                  </div>
                ) : (
                  <ul className="list-card">
                    {categoriasDoGrupo.map((categoria) => (
                      <li key={categoria.id} className="list-row">
                        <div>
                          <p className="font-medium text-text">
                            {categoria.nome}
                          </p>
                          <p className="text-sm text-text-secondary">
                            {categoria.situacao === "ativa"
                              ? "Ativa"
                              : "Inativa"}
                          </p>
                        </div>

                        <div className="flex flex-wrap gap-3 text-sm">
                          <button
                            type="button"
                            onClick={() => editar(categoria)}
                            className="link-action"
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => void alternarSituacao(categoria)}
                            className="link-action"
                          >
                            {categoria.situacao === "ativa"
                              ? "Inativar"
                              : "Ativar"}
                          </button>
                          <button
                            type="button"
                            onClick={() => abrirExclusao(categoria)}
                            className="link-danger"
                          >
                            Excluir
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })
        )}

        <ModalConfirmacao
          aberto={categoriaParaExcluir !== null}
          titulo="Excluir categoria"
          textoConfirmar="Excluir"
          textoCarregando="Excluindo..."
          variante="perigo"
          carregando={excluindo}
          erro={erroExclusao}
          onConfirmar={() => void confirmarExclusao()}
          onCancelar={() => setCategoriaParaExcluir(null)}
        >
          Excluir a categoria <strong>{categoriaParaExcluir?.nome}</strong>?
          Itens associados podem impedir a exclusão.
        </ModalConfirmacao>
      </div>
    </LayoutPainel>
  );
}

export default Categorias;
