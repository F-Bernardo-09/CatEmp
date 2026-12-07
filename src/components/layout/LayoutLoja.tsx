import { useEffect, useState } from "react";
import { Outlet, useParams } from "react-router";

import CabecalhoLoja from "./CabecalhoLoja";
import Rodape from "./Rodape";
import EstadoPagina from "../ui/EstadoPagina";
import type { Loja } from "../../schemas/loja";
import { buscarLojaPorSlug } from "../../services/lojas";

type EstadoLoja =
  | { tipo: "carregando"; slug: string }
  | { tipo: "erro"; slug: string; mensagem: string }
  | { tipo: "naoEncontrada"; slug: string }
  | { tipo: "pronta"; slug: string; loja: Loja };

function LayoutLoja() {
  const { slug } = useParams<{ slug: string }>();
  const [estado, setEstado] = useState<EstadoLoja>({
    tipo: "carregando",
    slug: "",
  });
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;

    if (!slug) {
      setEstado({ tipo: "naoEncontrada", slug: "" });
      return () => {
        ativo = false;
      };
    }

    const slugLoja = slug;
    setEstado({ tipo: "carregando", slug: slugLoja });

    async function carregarLoja() {
      try {
        const lojaEncontrada = await buscarLojaPorSlug(slugLoja);
        if (!ativo) return;

        if (!lojaEncontrada || lojaEncontrada.situacao !== "ativa") {
          setEstado({ tipo: "naoEncontrada", slug: slugLoja });
          return;
        }

        setEstado({
          tipo: "pronta",
          slug: slugLoja,
          loja: lojaEncontrada,
        });
      } catch (erroCarregamento) {
        console.error("Erro ao carregar loja:", erroCarregamento);
        if (ativo) {
          setEstado({
            tipo: "erro",
            slug: slugLoja,
            mensagem:
              erroCarregamento instanceof Error
                ? erroCarregamento.message
                : "Não foi possível carregar a loja.",
          });
        }
      }
    }

    void carregarLoja();

    return () => {
      ativo = false;
    };
  }, [slug, tentativa]);

  const slugAtual = slug ?? "";
  const estadoAtual =
    estado.slug === slugAtual
      ? estado
      : { tipo: "carregando" as const, slug: slugAtual };
  const loja = estadoAtual.tipo === "pronta" ? estadoAtual.loja : null;

  const conteudo =
    estadoAtual.tipo === "carregando" ? (
      <EstadoPagina tipo="carregando" mensagem="Carregando loja..." />
    ) : estadoAtual.tipo === "erro" ? (
      <EstadoPagina
        tipo="erro"
        titulo="Não foi possível carregar a loja"
        mensagem={estadoAtual.mensagem}
        acao={{
          rotulo: "Tentar novamente",
          onClick: () => setTentativa((atual) => atual + 1),
        }}
      />
    ) : estadoAtual.tipo === "naoEncontrada" ? (
      <EstadoPagina
        tipo="naoEncontrada"
        titulo="Loja não encontrada"
        mensagem="A loja que você está tentando acessar não existe ou está desativada."
      />
    ) : (
      <Outlet context={estadoAtual.loja} />
    );

  return (
    <div className="page-shell">
      <CabecalhoLoja loja={loja} slug={slugAtual} />
      {conteudo}
      <Rodape />
    </div>
  );
}

export default LayoutLoja;
