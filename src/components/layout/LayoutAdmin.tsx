import type { ReactNode } from "react";

import BotaoSair from "./BotaoSair";
import Cabecalho from "./Cabecalho";

interface LayoutAdminProps {
  children: ReactNode;
}

function LayoutAdmin({ children }: LayoutAdminProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <Cabecalho destino="/admin/tokens">
        <BotaoSair fundoEscuro />
      </Cabecalho>

      <main className="flex flex-1 flex-col">{children}</main>
    </div>
  );
}

export default LayoutAdmin;
