import { useState, type FormEvent } from "react";

import type { NovoTokenAcesso } from "../../schemas/token";
import { gerarToken } from "../../services/tokens";
import Button from "../ui/Button";

interface FormTokenProps {
  onInicio: () => void;
  onGerado: (token: NovoTokenAcesso) => void;
}

function FormToken({ onInicio, onGerado }: FormTokenProps) {
  const [emitidoPara, setEmitidoPara] = useState("");
  const [validadeDias, setValidadeDias] = useState("7");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function criar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setSalvando(true);
    setErro("");
    onInicio();
    try {
      const resultado = await gerarToken(emitidoPara, Number(validadeDias));
      setEmitidoPara("");
      onGerado(resultado);
    } catch (falha) {
      console.error("Erro ao gerar token de acesso:", falha);
      setErro(
        falha instanceof Error
          ? falha.message
          : "Não foi possível gerar o token.",
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <form
      onSubmit={criar}
      className="flex flex-col gap-4 rounded-card border border-border bg-card p-5"
    >
      <h2 className="text-lg font-semibold text-text">Gerar token</h2>
      <div className="grid gap-4 sm:grid-cols-[1fr_12rem]">
        <label className="form-field">
          <span className="form-label">Emitido para</span>
          <input
            className="form-control"
            value={emitidoPara}
            onChange={(e) => setEmitidoPara(e.target.value)}
            maxLength={120}
            required
          />
        </label>
        <label className="form-field">
          <span className="form-label">Validade (dias)</span>
          <input
            className="form-control"
            type="number"
            min="1"
            max="365"
            step="1"
            value={validadeDias}
            onChange={(e) => setValidadeDias(e.target.value)}
            required
          />
        </label>
      </div>
      {erro && (
        <p role="alert" className="form-error">
          {erro}
        </p>
      )}
      <Button
        type="submit"
        disabled={salvando}
        larguraTotal={false}
        className="self-start"
      >
        {salvando ? "Gerando..." : "Gerar token"}
      </Button>
    </form>
  );
}

export default FormToken;
