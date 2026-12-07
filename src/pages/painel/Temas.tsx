import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router";

import LayoutPainel from "../../components/layout/LayoutPainel";
import Alerta from "../../components/ui/Alerta";
import Button from "../../components/ui/Button";
import ModalConfirmacao from "../../components/ui/ModalConfirmacao";
import { mensagemDoErro } from "../../lib/erros";
import type { Tema } from "../../services/temas";
import {
  criarTema,
  excluirTema,
  listarTemasDaLoja,
} from "../../services/temas";

function Temas() {
  const [temas, setTemas] = useState<Tema[]>([]);
  const [nome, setNome] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [erroFormulario, setErroFormulario] = useState("");
  const [temaParaExcluir, setTemaParaExcluir] = useState<Tema | null>(null);
  const [excluindo, setExcluindo] = useState(false);
  const [erroExclusao, setErroExclusao] = useState("");

  // Só a carga inicial mostra "Carregando...". Depois a lista atualiza sem piscar.
  async function carregarTemas() {
    setErro("");

    try {
      setTemas(await listarTemasDaLoja());
    } catch (erroCarregamento) {
      console.error("Erro ao carregar temas:", erroCarregamento);
      setErro(mensagemDoErro(erroCarregamento));
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    void carregarTemas();
  }, []);

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setSalvando(true);
    setErroFormulario("");

    try {
      await criarTema(nome);
      setNome("");
      await carregarTemas();
    } catch (erroSalvamento) {
      console.error("Erro ao criar tema:", erroSalvamento);
      setErroFormulario(mensagemDoErro(erroSalvamento));
    } finally {
      setSalvando(false);
    }
  }

  function abrirExclusao(tema: Tema) {
    setErroExclusao("");
    setTemaParaExcluir(tema);
  }

  async function confirmarExclusao() {
    if (!temaParaExcluir) return;

    setExcluindo(true);
    setErroExclusao("");

    try {
      await excluirTema(temaParaExcluir.id);
    } catch (erroOperacao) {
      console.error("Erro ao excluir tema:", erroOperacao);
      setErroExclusao(
        "Não foi possível excluir. Verifique se o tema está associado a fotos e tente novamente.",
      );
      setExcluindo(false);
      return;
    }

    setExcluindo(false);
    setTemaParaExcluir(null);
    await carregarTemas();
  }

  return (
    <LayoutPainel>
      <div className="panel-page">
        <header className="page-header">
          <div>
            <p className="page-eyebrow">Painel da loja</p>
            <h1 className="page-title">Temas</h1>
          </div>
          <Link to="/painel" className="link-muted">
            Voltar ao painel
          </Link>
        </header>

        {erro && <Alerta>{erro}</Alerta>}

        <form onSubmit={salvar} className="card flex flex-col gap-4">
          <h2 className="section-title">Adicionar tema</h2>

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

          {erroFormulario && (
            <p role="alert" className="form-error">
              {erroFormulario}
            </p>
          )}

          <Button type="submit" disabled={salvando} className="self-start">
            {salvando ? "Salvando..." : "Adicionar tema"}
          </Button>
        </form>

        <section aria-labelledby="temas-cadastrados">
          <h2 id="temas-cadastrados" className="section-title mb-3">
            Temas cadastrados
          </h2>

          {carregando ? (
            <p role="status" className="text-sm text-text-secondary">
              Carregando temas...
            </p>
          ) : temas.length === 0 ? (
            <div className="empty-state">Nenhum tema cadastrado.</div>
          ) : (
            <ul className="list-card">
              {temas.map((tema) => (
                <li key={tema.id} className="list-row">
                  <span className="font-medium text-text">{tema.nome}</span>
                  <button
                    type="button"
                    onClick={() => abrirExclusao(tema)}
                    className="link-danger text-sm"
                  >
                    Excluir
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <ModalConfirmacao
          aberto={temaParaExcluir !== null}
          titulo="Excluir tema"
          textoConfirmar="Excluir"
          textoCarregando="Excluindo..."
          variante="perigo"
          carregando={excluindo}
          erro={erroExclusao}
          onConfirmar={() => void confirmarExclusao()}
          onCancelar={() => setTemaParaExcluir(null)}
        >
          Excluir o tema <strong>{temaParaExcluir?.nome}</strong>? Temas
          associados a fotos não podem ser excluídos.
        </ModalConfirmacao>
      </div>
    </LayoutPainel>
  );
}

export default Temas;
