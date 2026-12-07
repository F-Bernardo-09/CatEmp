import { useEffect, useState } from "react";
import type { Loja } from "../../schemas/loja";

import CabecalhoMarcaLoja from "./CabecalhoMarcaLoja";
import MenuNavegacaoLoja from "./MenuNavegacaoLoja";

interface CabecalhoLojaProps {
  loja: Loja | null;
  slug?: string;
}

function CabecalhoLoja({ loja, slug }: CabecalhoLojaProps) {
  const [cabecalhoVisivel, setCabecalhoVisivel] = useState(true);
  const slugLoja = loja?.slug ?? slug ?? "";

  useEffect(() => {
    let ultimaPosicao = window.scrollY;

    function atualizarVisibilidade() {
      const posicaoAtual = window.scrollY;

      if (posicaoAtual <= 20) {
        setCabecalhoVisivel(true);
        ultimaPosicao = posicaoAtual;
        return;
      }

      const deslocamento = posicaoAtual - ultimaPosicao;
      if (Math.abs(deslocamento) >= 6) {
        setCabecalhoVisivel(deslocamento < 0);
        ultimaPosicao = posicaoAtual;
      }
    }

    window.addEventListener("scroll", atualizarVisibilidade, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", atualizarVisibilidade);
    };
  }, []);

  return (
    <>
      <CabecalhoMarcaLoja
        loja={loja}
        slug={slugLoja}
        visivel={cabecalhoVisivel}
      />
      <MenuNavegacaoLoja
        slug={slugLoja}
        cabecalhoVisivel={cabecalhoVisivel}
      />
      <div className="site-header-loja-spacer" aria-hidden="true" />
    </>
  );
}

export default CabecalhoLoja;
