import type { ReactNode } from "react";

const classesPorTipo = {
  erro: "alert-error",
  aviso: "alert-warning",
  sucesso: "alert-success",
} as const;

interface AlertaProps {
  tipo?: keyof typeof classesPorTipo;
  titulo?: string;
  /** Por padrão: erro = "alert"; aviso e sucesso = "status". */
  papel?: "alert" | "status";
  acao?: { rotulo: string; onClick: () => void };
  className?: string;
  children: ReactNode;
}

function Alerta({
  tipo = "erro",
  titulo,
  papel,
  acao,
  className,
  children,
}: AlertaProps) {
  const classes = [
    classesPorTipo[tipo],
    acao && "flex flex-wrap items-center justify-between gap-3",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      role={papel ?? (tipo === "erro" ? "alert" : "status")}
      className={classes}
    >
      <div>
        {titulo && <p className="font-semibold">{titulo}</p>}
        <div>{children}</div>
      </div>

      {acao && (
        <button type="button" onClick={acao.onClick} className="link-action">
          {acao.rotulo}
        </button>
      )}
    </div>
  );
}

export default Alerta;
