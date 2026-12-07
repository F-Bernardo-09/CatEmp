import { useParams } from "react-router";

import Alerta from "../ui/Alerta";
import Button from "../ui/Button";
import LayoutPainel from "../layout/LayoutPainel";
import EtapaAdicionais from "./forms-item/EtapaAdicionais";
import EtapaCategorias from "./forms-item/EtapaCategorias";
import EtapaDadosBasicos from "./forms-item/EtapaDadosBasicos";
import EtapaImagensTemas from "./forms-item/EtapaImagensTemas/EtapaImagensTemas";
import useFormItem from "./forms-item/useFormItem";

function FormItem() {
  const { id: itemId } = useParams<{ id: string }>();

  const {
    modoEdicao,
    carregandoItem,
    erroCarregar,
    etapaAtual,
    etapaRef,
    dados,
    salvando,
    erroSalvar,
    categoriasDisponiveis,
    temasDisponiveis,
    erroImagens,
    totalEtapas,
    etapaConfig,
    progresso,
    atualizarCampo,
    alternarCategoria,
    adicionarCategoria,
    adicionarImagens,
    atualizarTextoAlternativo,
    definirImagemPrincipal,
    moverImagem,
    atualizarTemaImagem,
    adicionarTema,
    removerImagem,
    adicionarAdicional,
    atualizarAdicional,
    removerAdicional,
    avancarEtapa,
    voltarEtapa,
    finalizarFormulario,
  } = useFormItem(itemId);

  if (carregandoItem) {
    return (
      <LayoutPainel>
        <p role="status" className="text-sm text-text-secondary">
          Carregando item…
        </p>
      </LayoutPainel>
    );
  }

  if (erroCarregar) {
    return (
      <LayoutPainel>
        <Alerta>{erroCarregar}</Alerta>
      </LayoutPainel>
    );
  }

  return (
    <LayoutPainel>
      <div className="panel-page max-w-3xl">
        <header>
          <p className="page-eyebrow">Painel da loja</p>
          <h1 className="page-title">
            {modoEdicao ? "Editar item" : "Cadastrar item"}
          </h1>
        </header>

        <section
          aria-label="Progresso do formulário"
          className="flex flex-col gap-3"
        >
          <p className="text-sm text-text-secondary">
            Etapa {etapaAtual} de {totalEtapas}: {etapaConfig?.titulo}
          </p>
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-surface"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progresso}
            aria-label="Progresso do cadastro"
          >
            <div
              className="h-full rounded-full bg-primary transition-all duration-300"
              style={{ width: `${progresso}%` }}
            />
          </div>
        </section>

        <form onSubmit={finalizarFormulario} className="flex flex-col gap-8">
          {etapaConfig?.id === "basicos" && (
            <EtapaDadosBasicos
              etapaRef={etapaRef}
              tipo={dados.tipo}
              modalidade={dados.modalidade}
              titulo={dados.titulo}
              descricao={dados.descricao}
              preco={dados.preco}
              precoReposicao={dados.precoReposicao}
              emDestaque={dados.emDestaque}
              onTipoChange={(tipo) => atualizarCampo("tipo", tipo)}
              onModalidadeChange={(modalidade) =>
                atualizarCampo("modalidade", modalidade)
              }
              onTituloChange={(titulo) => atualizarCampo("titulo", titulo)}
              onDescricaoChange={(descricao) =>
                atualizarCampo("descricao", descricao)
              }
              onPrecoChange={(preco) => atualizarCampo("preco", preco)}
              onPrecoReposicaoChange={(precoReposicao) =>
                atualizarCampo("precoReposicao", precoReposicao)
              }
              onDestaqueChange={(emDestaque) =>
                atualizarCampo("emDestaque", emDestaque)
              }
            />
          )}

          {etapaConfig?.id === "imagens" && (
            <EtapaImagensTemas
              etapaRef={etapaRef}
              imagens={dados.imagens}
              temasDisponiveis={temasDisponiveis}
              erro={erroImagens}
              onAdicionarImagens={adicionarImagens}
              onAdicionarTema={adicionarTema}
              onAtualizarTema={atualizarTemaImagem}
              onAtualizarTextoAlternativo={atualizarTextoAlternativo}
              onDefinirPrincipal={definirImagemPrincipal}
              onMoverImagem={moverImagem}
              onRemoverImagem={removerImagem}
            />
          )}

          {etapaConfig?.id === "categorias" && (
            <EtapaCategorias
              etapaRef={etapaRef}
              categoriasDisponiveis={categoriasDisponiveis}
              categoriasSelecionadas={dados.categorias}
              onAlternarCategoria={alternarCategoria}
              onAdicionarCategoria={adicionarCategoria}
            />
          )}

          {etapaConfig?.id === "adicionais" && (
            <EtapaAdicionais
              etapaRef={etapaRef}
              adicionais={dados.adicionais}
              onAdicionarAdicional={adicionarAdicional}
              onAtualizarAdicional={atualizarAdicional}
              onRemoverAdicional={removerAdicional}
            />
          )}

          <nav
            aria-label="Navegação do formulário"
            className="flex flex-col gap-4 border-t border-border pt-6"
          >
            {erroSalvar && <Alerta>{erroSalvar}</Alerta>}

            <div className="flex items-center justify-between gap-3">
              {etapaAtual > 1 ? (
                <Button
                  variante="secundario"
                  onClick={voltarEtapa}
                  disabled={salvando}
                >
                  Voltar
                </Button>
              ) : (
                <span />
              )}

              {etapaAtual < totalEtapas ? (
                <Button onClick={avancarEtapa} disabled={salvando}>
                  Próximo
                </Button>
              ) : (
                <Button type="submit" disabled={salvando}>
                  {salvando ? "Salvando…" : "Concluir"}
                </Button>
              )}
            </div>
          </nav>
        </form>
      </div>
    </LayoutPainel>
  );
}

export default FormItem;
