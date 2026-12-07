import CabecalhoPublico from "../../components/layout/CabecalhoPublico";
import Rodape from "../../components/layout/Rodape";
import { CarrinhoConteudo } from "./Carrinho";

function CarrinhoPublico() {
  return (
    <div className="page-shell">
      <CabecalhoPublico />
      <CarrinhoConteudo />
      <Rodape />
    </div>
  );
}

export default CarrinhoPublico;
