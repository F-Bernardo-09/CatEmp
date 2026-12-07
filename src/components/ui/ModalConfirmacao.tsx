import type { ReactNode } from "react";

import Alerta from "./Alerta";
import Button from "./Button";
import Modal from "./Modal";

interface ModalConfirmacaoProps {
  aberto: boolean;
  titulo: string;
  children: ReactNode;
  textoConfirmar?: string;
  textoCancelar?: string;
  textoCarregando?: string;
  variante?: "primario" | "perigo";
  carregando?: boolean;
  erro?: string;
  onConfirmar: () => void;
  onCancelar: () => void;
}

function ModalConfirmacao({
  aberto,
  titulo,
  children,
  textoConfirmar = "Confirmar",
  textoCancelar = "Cancelar",
  textoCarregando = "Aguarde...",
  variante = "primario",
  carregando = false,
  erro = "",
  onConfirmar,
  onCancelar,
}: ModalConfirmacaoProps) {
  return (
    <Modal
      aberto={aberto}
      titulo={titulo}
      bloqueado={carregando}
      onFechar={onCancelar}
      acoes={
        <>
          <Button
            variante="secundario"
            tamanho="sm"
            onClick={onCancelar}
            disabled={carregando}
          >
            {textoCancelar}
          </Button>
          <Button
            variante={variante}
            tamanho="sm"
            onClick={onConfirmar}
            disabled={carregando}
          >
            {carregando ? textoCarregando : textoConfirmar}
          </Button>
        </>
      }
    >
      {children}
      {erro && <Alerta className="mt-3">{erro}</Alerta>}
    </Modal>
  );
}

export default ModalConfirmacao;
