import { Navigate, Outlet, useLocation } from "react-router";

import Carregando from "../../components/ui/Carregando";
import { useAuth } from "../../hooks/useAuth";
import type { Usuario } from "../../types/database";

interface RotaProtegidaProps {
  /** Se informado, só esse papel acessa. Os demais vão para /painel. */
  papel?: Usuario["papel"];
}

function RotaProtegida({ papel }: RotaProtegidaProps) {
  const { autenticado, perfil, carregando } = useAuth();
  const location = useLocation();

  if (carregando) {
    return <Carregando mensagem="Verificando permissões..." />;
  }

  if (!autenticado) {
    return (
      <Navigate
        to="/entrar"
        replace
        state={{ de: `${location.pathname}${location.search}` }}
      />
    );
  }

  if (papel && perfil?.papel !== papel) {
    return <Navigate to="/painel" replace />;
  }

  return <Outlet />;
}

export default RotaProtegida;
