import { useEffect, useState } from "react";
import { useOutletContext, useSearchParams } from "react-router";

import Button from "../../components/ui/Button";
import ButtonLink from "../../components/ui/ButtonLink";
import ModalConfirmacao from "../../components/ui/ModalConfirmacao";
import { classesBotao } from "../../components/ui/classesBotao";
import { useCarrinho } from "../../hooks/useCarrinho";
import {
  criarUrlCarrinho,
  lerCarrinhoDaUrl,
  serializarCarrinhoParaUrl,
} from "../../lib/carrinhoUrl";
import { formatarPreco } from "../../lib/formatar";
import { criarUrlWhatsApp, montarMensagemPedido } from "../../lib/whatsapp";
import type { Loja } from "../../schemas/loja";

type EstadoCopia = "ocioso" | "copiado" | "erro";

function rotuloCopia(estado: EstadoCopia): string {
  if (estado === "copiado") return "Link copiado";
  if (estado === "erro") return "Não foi possível copiar";
  return "Copiar link";
}

interface CarrinhoConteudoProps {
  loja?: Loja;
}

export function CarrinhoConteudo({ loja }: CarrinhoConteudoProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    itens,
    quantidadeItens,
    total,
    remover,
    alterarQuantidade,
    substituir,
    limpar,
  } = useCarrinho();
  const [urlCompartilhavel, setUrlCompartilhavel] = useState("");
  const [estadoCopia, setEstadoCopia] = useState<EstadoCopia>("ocioso");
  const [confirmandoLimpeza, setConfirmandoLimpeza] = useState(false);

  useEffect(() => {
    const itensDaUrl = lerCarrinhoDaUrl(searchParams.toString());
    if (itensDaUrl) {
      substituir(itensDaUrl);
      setUrlCompartilhavel(
        criarUrlCarrinho(itensDaUrl, window.location.origin),
      );
    }
  }, []);

  useEffect(() => {
    if (searchParams.has("c")) return;
    setUrlCompartilhavel(criarUrlCarrinho(itens, window.location.origin));
  }, [itens, searchParams]);

  function atualizarUrl() {
    setSearchParams(
      new URLSearchParams(serializarCarrinhoParaUrl(itens).slice(1)),
    );
  }

  async function copiarLink() {
    const link = criarUrlCarrinho(itens, window.location.origin);

    try {
      await navigator.clipboard.writeText(link);
      setEstadoCopia("copiado");
    } catch (erro) {
      console.error("Erro ao copiar link do carrinho:", erro);
      setEstadoCopia("erro");
    }

    window.setTimeout(() => setEstadoCopia("ocioso"), 2000);
  }

  function confirmarLimpeza() {
    limpar();
    setConfirmandoLimpeza(false);
  }

  const lojas = [
    ...new Map(
      itens.map((item) => [
        item.lojaId,
        {
          id: item.lojaId,
          nome: item.lojaNome,
          whatsapp: item.lojaWhatsapp,
        },
      ]),
    ).values(),
  ];

  return (
    <main className="page-body max-w-5xl">
      <header>
        {loja && (
          <p className="page-eyebrow">
            <span>{loja.nome_comercial}</span> / Pedido
          </p>
        )}
        {!loja && <p className="page-eyebrow">Pedido</p>}
        <h1 className="page-title">Carrinho</h1>
        <p className="mt-2 text-sm text-text-secondary">
          {quantidadeItens}{" "}
          {quantidadeItens === 1 ? "item selecionado" : "itens selecionados"}
        </p>
      </header>

      {itens.length === 0 ? (
        <section className="empty-state">
          <p>Seu carrinho está vazio.</p>
          <ButtonLink to={loja ? `/${loja.slug}` : "/"} className="mt-5">
            {loja ? "Voltar à loja" : "Voltar ao início"}
          </ButtonLink>
        </section>
      ) : (
        <>
          <section className="flex flex-col gap-4">
            {itens.map((item) => (
              <article
                key={item.chave}
                className="card grid gap-4 p-4 sm:grid-cols-[8rem_1fr_auto]"
              >
                <div className="h-32 overflow-hidden rounded-card bg-surface sm:h-28">
                  {item.fotoUrl ? (
                    <img
                      src={item.fotoUrl}
                      alt={item.titulo}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-text-secondary">
                      Sem imagem
                    </div>
                  )}
                </div>

                <div>
                  <p className="text-xs uppercase tracking-[0.08em] text-text-secondary">
                    {item.lojaNome}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold">{item.titulo}</h2>
                  <p className="mt-1 text-sm text-text-secondary">
                    {item.modalidade === "aluguel" ? "Aluguel" : "Venda"}
                  </p>
                  <p className="mt-2 font-semibold">
                    {item.tipo === "servico"
                      ? "Preço mínimo: "
                      : item.tipo === "produto"
                        ? "Preço fixo: "
                        : "Valor base: "}
                    {formatarPreco(item.precoBase)}
                  </p>
                </div>

                <div className="flex items-end justify-between gap-3 sm:flex-col sm:items-end">
                  <label className="flex items-center gap-2 text-sm">
                    Qtd.
                    <input
                      className="form-control w-20"
                      type="number"
                      min="1"
                      step="1"
                      value={item.quantidade}
                      onChange={(evento) =>
                        alterarQuantidade(
                          item.chave,
                          Number(evento.target.value),
                        )
                      }
                      aria-label={`Quantidade de ${item.titulo}`}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => remover(item.chave)}
                    className="link-danger text-sm"
                  >
                    Remover
                  </button>
                </div>
              </article>
            ))}
          </section>

          <aside className="card flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="font-semibold">
                {itens.some((item) => item.tipo === "servico")
                  ? "Total mínimo estimado"
                  : "Total estimado"}
              </span>
              <strong className="text-xl">{formatarPreco(total)}</strong>
            </div>

            <p className="text-sm text-text-secondary">
              Pagamento de 50% do valor na confirmação e restante até 3 dias
              antes do evento. Em caso de cancelamento, aplica-se taxa de
              desistência. Danos ou perdas seguem o valor de reposição.{" "}
              <strong>Não trabalhamos com fiado.</strong>
            </p>

            <div className="flex flex-wrap gap-3">
              <Button variante="secundario" onClick={atualizarUrl}>
                Compartilhar carrinho
              </Button>
              <Button
                variante="secundario"
                onClick={() => void copiarLink()}
                aria-live="polite"
              >
                {rotuloCopia(estadoCopia)}
              </Button>
              <Button
                variante="perigoContorno"
                onClick={() => setConfirmandoLimpeza(true)}
              >
                Limpar carrinho
              </Button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {lojas.map((loja) => {
                const itensDaLoja = itens.filter(
                  (item) => item.lojaId === loja.id,
                );
                const mensagem = montarMensagemPedido(itensDaLoja);
                const url = criarUrlWhatsApp(loja.whatsapp, mensagem);

                return (
                  <a
                    key={loja.id}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={classesBotao({ variante: "whatsapp" })}
                  >
                    Solicitar via WhatsApp — {loja.nome}
                  </a>
                );
              })}
            </div>
          </aside>
        </>
      )}

      {urlCompartilhavel && itens.length > 0 && (
        <p className="break-all text-xs text-text-secondary">
          Link compartilhável: {urlCompartilhavel}
        </p>
      )}

      <ModalConfirmacao
        aberto={confirmandoLimpeza}
        titulo="Limpar carrinho"
        textoConfirmar="Limpar"
        variante="perigo"
        onConfirmar={confirmarLimpeza}
        onCancelar={() => setConfirmandoLimpeza(false)}
      >
        Todos os itens serão removidos do carrinho. Deseja continuar?
      </ModalConfirmacao>
    </main>
  );
}

function Carrinho() {
  const loja = useOutletContext<Loja>();
  return <CarrinhoConteudo loja={loja} />;
}

export default Carrinho;
