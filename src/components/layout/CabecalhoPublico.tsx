import Cabecalho from "./Cabecalho";
import ButtonLink from "../ui/ButtonLink";

function CabecalhoPublico() {
  return (
    <Cabecalho destino="/">
      <ButtonLink to="/entrar" variante="contornoInverso" tamanho="sm">
        Iniciar sessão
      </ButtonLink>
    </Cabecalho>
  );
}

export default CabecalhoPublico;
