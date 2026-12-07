import { useEffect, useState } from "react";
import { Link } from "react-router";

import LayoutPainel from "../../components/layout/LayoutPainel";
import Alerta from "../../components/ui/Alerta";
import ButtonLink from "../../components/ui/ButtonLink";
import { useAuth } from "../../hooks/useAuth";
import { useLojaDoUsuario } from "../../hooks/useLojaDoUsuario";
import type { ResumoPainel as ResumoPainelDados } from "../../services/resumoPainel";
import { obterResumoPainel } from "../../services/resumoPainel";

const RESUMO_VAZIO: ResumoPainelDados = {
  itensPublicados: 0,
  itensRascunho: 0,
  fotosCadastradas: 0,
};

function avisoLojaInativa(situacao: string): string {
  if (situacao === "pendente") {
    return "Sua loja aguarda ativação e ainda não aparece no catálogo público.";
  }
  if (situacao === "suspensa") {
    return "Sua loja está suspensa e não aparece no catálogo público.";
  }
  return "Sua loja está encerrada e não aparece no catálogo público.";
}

function PainelInicio() {
  const { perfil } = useAuth();
  const {
    loja,
    carregando: carregandoLoja,
    erro: erroLoja,
    atualizar: atualizarLoja,
  } = useLojaDoUsuario();
  const [resumo, setResumo] = useState<ResumoPainelDados | null>(null);
  const [carregandoResumo, setCarregandoResumo] = useState(true);
  const [erroResumo, setErroResumo] = useState("");
  const [tentativaResumo, setTentativaResumo] = useState(0);

  const nomeUsuario = perfil?.nome || "Usuário";

  useEffect(() => {
    if (carregandoLoja) return;

    let ativo = true;

    async function carregarResumo() {
      setCarregandoResumo(true);
      setErroResumo("");
      setResumo(null);

      if (!loja) {
        setResumo(erroLoja ? null : RESUMO_VAZIO);
        setCarregandoResumo(false);
        return;
      }

      try {
        const dados = await obterResumoPainel(loja.id);
        if (ativo) setResumo(dados);
      } catch (erro) {
        console.error("Erro ao carregar resumo do painel:", erro);
        if (ativo) {
          setErroResumo(
            erro instanceof Error
              ? erro.message
              : "Não foi possível carregar o resumo da loja.",
          );
        }
      } finally {
        if (ativo) setCarregandoResumo(false);
      }
    }

    void carregarResumo();

    return () => {
      ativo = false;
    };
  }, [carregandoLoja, erroLoja, loja, tentativaResumo]);

  function tentarNovamente() {
    if (erroLoja) {
      void atualizarLoja();
      return;
    }
    setTentativaResumo((tentativa) => tentativa + 1);
  }

  const mostrandoResumo = carregandoLoja || carregandoResumo;
  const dadosResumo =
    resumo ?? (!erroLoja && !erroResumo ? RESUMO_VAZIO : null);

  const indicadores = [
    { rotulo: "Itens publicados", valor: dadosResumo?.itensPublicados },
    { rotulo: "Rascunhos", valor: dadosResumo?.itensRascunho },
    { rotulo: "Fotos cadastradas", valor: dadosResumo?.fotosCadastradas },
  ];

  return (
    <LayoutPainel>
      <div className="flex flex-col gap-8">
        <header className="flex items-center justify-between gap-4">
          <div>
            <p className="page-eyebrow">Olá, {nomeUsuario}</p>
            <h1 className="page-title">Painel da loja</h1>
            <p className="mt-1 text-sm text-text-secondary">
              Gerencie os produtos e serviços da sua loja.
            </p>
          </div>

          <div
            className="flex size-12 shrink-0 items-center justify-center rounded-full border border-border bg-card text-lg font-bold text-text"
            aria-hidden="true"
          >
            {nomeUsuario.charAt(0).toUpperCase()}
          </div>
        </header>

        {loja && loja.situacao !== "ativa" && (
          <Alerta tipo="aviso" titulo="Loja inativa">
            <p>{avisoLojaInativa(loja.situacao)}</p>
            <Link to="/painel/loja" className="link-action mt-2 inline-block">
              Ver configurações da loja
            </Link>
          </Alerta>
        )}

        {(erroLoja || erroResumo) && (
          <Alerta
            acao={{ rotulo: "Tentar novamente", onClick: tentarNovamente }}
          >
            {erroLoja || erroResumo}
          </Alerta>
        )}

        <section
          aria-label="Ações principais"
          className="flex flex-col gap-3 sm:flex-row"
        >
          <ButtonLink to="/painel/itens/novo">
            Adicionar produto/serviço
          </ButtonLink>

          {loja?.slug ? (
            <ButtonLink
              to={`/${loja.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              variante="secundario"
            >
              Ver minha loja pública ↗
              <span className="sr-only"> (abre em nova aba)</span>
            </ButtonLink>
          ) : (
            <ButtonLink to="/painel/loja" variante="secundario">
              Configurar loja
            </ButtonLink>
          )}
        </section>

        <section aria-labelledby="resumo-titulo">
          <h2 id="resumo-titulo" className="section-title mb-4">
            Resumo da loja
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {indicadores.map((indicador) => (
              <article key={indicador.rotulo} className="card">
                <h3 className="text-sm text-text-secondary">
                  {indicador.rotulo}
                </h3>

                <p
                  className="mt-3 text-3xl font-bold text-text"
                  aria-live="polite"
                >
                  {mostrandoResumo || !dadosResumo ? "--" : indicador.valor}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </LayoutPainel>
  );
}

export default PainelInicio;
