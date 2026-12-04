import { Link } from "react-router";

import Cabecalho from "./Cabecalho";

function CabecalhoPublico() {
  return (
    <Cabecalho destino="/">
      <Link
        to="/entrar"
        className="rounded-button border border-text-inverse/30 px-4 py-2 transition-colors hover:bg-white/10"
      >
        Iniciar sessão
      </Link>
    </Cabecalho>
  );
}

export default CabecalhoPublico;
