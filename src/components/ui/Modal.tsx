import type { ReactNode } from "react";

import Button from "./Button";

interface ModalProps {
  aberto: boolean;
  titulo: string;
  children: ReactNode;
  onFechar: () => void;
}

function Modal({ aberto, titulo, children, onFechar }: ModalProps) {
  if (!aberto) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-5">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titulo"
        className="w-full max-w-md rounded-card bg-white p-6"
      >
        <h2 id="modal-titulo" className="text-lg font-semibold text-text">
          {titulo}
        </h2>

        <div className="mt-3 text-sm text-text-secondary">{children}</div>

        <Button
          type="button"
          variante="secundario"
          onClick={onFechar}
          className="mt-3"
        >
          Fechar
        </Button>
      </div>
    </div>
  );
}

export default Modal;
