import { useEffect, useState, type FormEvent } from "react";

import LayoutPainel from "../../components/layout/LayoutPainel";
import Alerta from "../../components/ui/Alerta";
import Button from "../../components/ui/Button";
import { useLojaDoUsuario } from "../../hooks/useLojaDoUsuario";
import { mensagemDoErro } from "../../lib/erros";
import type { Loja } from "../../schemas/loja";
import { salvarLojaDoUsuario } from "../../services/lojas";

// ATENÇÃO: "situacao" não deveria ser controlada pelo formulário.
// Garanta no banco (RLS/trigger) que a lojista não altera a própria situação.
const estadoInicial: Omit<
  Loja,
  "id" | "usuario_id" | "criado_em" | "atualizado_em"
> = {
  nome_comercial: "",
  slug: "",
  descricao: "",
  logo_url: null,
  capa_url: null,
  email: "",
  telefone: "",
  whatsapp: "",
  bairro: "",
  cidade: "",
  estado: "",
  situacao: "ativa",
};

function PerfilLoja() {
  const { loja, carregando, erro, atualizar } = useLojaDoUsuario();
  const [formulario, setFormulario] = useState(estadoInicial);
  const [salvando, setSalvando] = useState(false);
  const [sucesso, setSucesso] = useState(false);
  const [erroSalvar, setErroSalvar] = useState("");

  useEffect(() => {
    if (!loja) return;

    setFormulario({
      nome_comercial: loja.nome_comercial,
      slug: loja.slug,
      descricao: loja.descricao ?? "",
      logo_url: loja.logo_url ?? null,
      capa_url: loja.capa_url ?? null,
      email: loja.email ?? "",
      telefone: loja.telefone ?? "",
      whatsapp: loja.whatsapp,
      bairro: loja.bairro ?? "",
      cidade: loja.cidade ?? "",
      estado: loja.estado ?? "",
      situacao: loja.situacao,
    });
  }, [loja]);

  function atualizarCampo<T extends keyof typeof formulario>(
    campo: T,
    valor: (typeof formulario)[T],
  ) {
    setFormulario((atual) => ({ ...atual, [campo]: valor }));
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setSalvando(true);
    setSucesso(false);
    setErroSalvar("");

    try {
      await salvarLojaDoUsuario({
        ...formulario,
        whatsapp: formulario.whatsapp.replace(/\D/g, ""),
      });
      await atualizar();
      setSucesso(true);
    } catch (erroOperacao) {
      console.error("Erro ao salvar loja:", erroOperacao);
      setErroSalvar(
        mensagemDoErro(erroOperacao, "Não foi possível salvar a loja."),
      );
    } finally {
      setSalvando(false);
    }
  }

  const linkPublico = loja?.slug
    ? `${window.location.origin}/${loja.slug}`
    : null;

  return (
    <LayoutPainel>
      <div className="panel-page">
        <header className="page-header">
          <div>
            <p className="page-eyebrow">Painel da loja</p>
            <h1 className="page-title">Perfil da loja</h1>
          </div>
          <span className="badge">{loja?.situacao ?? "pendente"}</span>
        </header>

        {erro && <Alerta>{erro}</Alerta>}
        {erroSalvar && <Alerta>{erroSalvar}</Alerta>}
        {sucesso && (
          <Alerta tipo="sucesso">Perfil da loja salvo com sucesso.</Alerta>
        )}

        {carregando ? (
          <p role="status" className="text-sm text-text-secondary">
            Carregando perfil da loja...
          </p>
        ) : (
          <form onSubmit={salvar} className="card flex flex-col gap-6">
            <div className="rounded-card border border-border bg-surface p-4">
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-text-secondary">
                Link público
              </p>
              <p className="mt-2 break-all text-sm text-text">
                {linkPublico ?? "Salve a loja para gerar o link público."}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <label className="form-field md:col-span-2">
                <span className="form-label">Nome comercial</span>
                <input
                  className="form-control"
                  value={formulario.nome_comercial}
                  onChange={(evento) =>
                    atualizarCampo("nome_comercial", evento.target.value)
                  }
                  required
                />
              </label>

              <label className="form-field">
                <span className="form-label">Slug</span>
                <input
                  className="form-control"
                  value={formulario.slug}
                  onChange={(evento) =>
                    atualizarCampo("slug", evento.target.value)
                  }
                  required
                />
              </label>

              <label className="form-field">
                <span className="form-label">WhatsApp</span>
                <input
                  className="form-control"
                  value={formulario.whatsapp}
                  onChange={(evento) =>
                    atualizarCampo("whatsapp", evento.target.value)
                  }
                  required
                  inputMode="numeric"
                />
              </label>

              <label className="form-field md:col-span-2">
                <span className="form-label">Descrição</span>
                <textarea
                  className="form-control min-h-28"
                  value={formulario.descricao ?? ""}
                  onChange={(evento) =>
                    atualizarCampo("descricao", evento.target.value)
                  }
                />
              </label>

              <label className="form-field">
                <span className="form-label">E-mail</span>
                <input
                  className="form-control"
                  type="email"
                  value={formulario.email ?? ""}
                  onChange={(evento) =>
                    atualizarCampo("email", evento.target.value)
                  }
                />
              </label>

              <label className="form-field">
                <span className="form-label">Telefone</span>
                <input
                  className="form-control"
                  value={formulario.telefone ?? ""}
                  onChange={(evento) =>
                    atualizarCampo("telefone", evento.target.value)
                  }
                />
              </label>

              <label className="form-field">
                <span className="form-label">Bairro</span>
                <input
                  className="form-control"
                  value={formulario.bairro ?? ""}
                  onChange={(evento) =>
                    atualizarCampo("bairro", evento.target.value)
                  }
                />
              </label>

              <label className="form-field">
                <span className="form-label">Cidade</span>
                <input
                  className="form-control"
                  value={formulario.cidade ?? ""}
                  onChange={(evento) =>
                    atualizarCampo("cidade", evento.target.value)
                  }
                />
              </label>

              <label className="form-field">
                <span className="form-label">Estado</span>
                <input
                  className="form-control"
                  maxLength={2}
                  value={formulario.estado ?? ""}
                  onChange={(evento) =>
                    atualizarCampo("estado", evento.target.value.toUpperCase())
                  }
                />
              </label>
            </div>

            <div className="flex items-center justify-end gap-3">
              <Button type="submit" disabled={salvando}>
                {salvando ? "Salvando..." : "Salvar perfil"}
              </Button>
            </div>
          </form>
        )}
      </div>
    </LayoutPainel>
  );
}

export default PerfilLoja;
