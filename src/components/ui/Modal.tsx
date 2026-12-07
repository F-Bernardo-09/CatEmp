import {
  useEffect,
  useId,
  useRef,
  type MouseEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import Button from "./Button";

const SELETOR_FOCAVEIS =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

interface ModalProps {
  aberto: boolean;
  titulo: string;
  children: ReactNode;
  /** Botões do rodapé. Se omitido, mostra um "Fechar". */
  acoes?: ReactNode;
  /** Impede fechar por Esc ou clique no fundo (ex.: durante uma requisição). */
  bloqueado?: boolean;
  onFechar: () => void;
}

function Modal({
  aberto,
  titulo,
  children,
  acoes,
  bloqueado = false,
  onFechar,
}: ModalProps) {
  const idTitulo = useId();
  const idDescricao = useId();
  const painelRef = useRef<HTMLDivElement>(null);
  const onFecharRef = useRef(onFechar);
  const bloqueadoRef = useRef(bloqueado);

  // Mantém os valores atuais sem reexecutar o efeito principal
  // (que devolveria e roubaria o foco a cada render do pai).
  useEffect(() => {
    onFecharRef.current = onFechar;
    bloqueadoRef.current = bloqueado;
  });

  useEffect(() => {
    if (!aberto) return;

    const elementoAnterior = document.activeElement as HTMLElement | null;
    const overflowAnterior = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    painelRef.current?.focus();

    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key === "Escape") {
        if (!bloqueadoRef.current) onFecharRef.current();
        return;
      }

      if (evento.key !== "Tab") return;

      const painel = painelRef.current;
      if (!painel) return;

      const focaveis = Array.from(
        painel.querySelectorAll<HTMLElement>(SELETOR_FOCAVEIS),
      );

      if (focaveis.length === 0) {
        evento.preventDefault();
        painel.focus();
        return;
      }

      const primeiro = focaveis[0];
      const ultimo = focaveis[focaveis.length - 1];
      const ativo = document.activeElement;

      if (!painel.contains(ativo)) {
        evento.preventDefault();
        primeiro.focus();
      } else if (evento.shiftKey && (ativo === primeiro || ativo === painel)) {
        evento.preventDefault();
        ultimo.focus();
      } else if (!evento.shiftKey && ativo === ultimo) {
        evento.preventDefault();
        primeiro.focus();
      }
    }

    document.addEventListener("keydown", aoTeclar);

    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.body.style.overflow = overflowAnterior;
      elementoAnterior?.focus();
    };
  }, [aberto]);

  if (!aberto) return null;

  function aoClicarNoFundo(evento: MouseEvent<HTMLDivElement>) {
    if (evento.target === evento.currentTarget && !bloqueado) onFechar();
  }

  return createPortal(
    <div className="modal-backdrop" onMouseDown={aoClicarNoFundo}>
      <div
        ref={painelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        aria-describedby={idDescricao}
        tabIndex={-1}
        className="modal-panel"
      >
        <h2 id={idTitulo} className="modal-title">
          {titulo}
        </h2>

        <div id={idDescricao} className="modal-body">
          {children}
        </div>

        <div className="modal-actions">
          {acoes ?? (
            <Button variante="secundario" tamanho="sm" onClick={onFechar}>
              Fechar
            </Button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

export default Modal;
