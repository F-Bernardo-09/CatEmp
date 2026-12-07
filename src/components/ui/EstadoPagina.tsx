import Button from "./Button";

type TipoEstado = "carregando" | "erro" | "naoEncontrada";

interface EstadoPaginaProps {
  tipo: TipoEstado;
  titulo?: string;
  mensagem?: string;
  acao?: {
    rotulo: string;
    onClick: () => void;
  };
}

function EstadoPagina({
  tipo,
  titulo,
  mensagem,
  acao,
}: EstadoPaginaProps) {
  return (
    <main className="page-state">
      {tipo === "carregando" ? (
        <p role="status" className="text-sm text-text-secondary">
          {mensagem ?? "Carregando..."}
        </p>
      ) : (
        <>
          <h1 className="page-title">
            {titulo ?? (tipo === "erro" ? "Ocorreu um erro" : "Não encontrado")}
          </h1>
          {mensagem && (
            <p role={tipo === "erro" ? "alert" : undefined} className="text-text-secondary">
              {mensagem}
            </p>
          )}
          {acao && (
            <Button className="mt-2" onClick={acao.onClick}>
              {acao.rotulo}
            </Button>
          )}
        </>
      )}
    </main>
  );
}

export default EstadoPagina;
