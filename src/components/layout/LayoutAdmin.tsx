import type { ReactNode } from "react";

import { useAuth } from "../../hooks/useAuth";
import Button from "../ui/Button";
import Cabecalho from "./Cabecalho";

interface LayoutAdminProps {
  children: ReactNode;
}

function LayoutAdmin({ children }: LayoutAdminProps) {
  const { sair } = useAuth();

  return (
    <div>
      <Cabecalho destino="/admin/tokens">
        <Button variante="contorno" larguraTotal={false} onClick={sair}>
          Sair da sessão
        </Button>
      </Cabecalho>
      <main>{children}</main>
    </div>
  );
}

export default LayoutAdmin;
