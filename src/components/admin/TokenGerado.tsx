import { useState } from "react";

import type { NovoTokenAcesso } from "../../schemas/token";
import { dataHora } from "../../utils/dataHora";

interface TokenGeradoProps {
  dados: NovoTokenAcesso;
  onFechar: () => void;
}

function TokenGerado({ dados, onFechar }: TokenGeradoProps) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    await navigator.clipboard.writeText(dados.token);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  return (
    <section
      aria-labelledby="token-gerado"
      className="rounded-card border border-green-700 bg-card p-5"
    >
      <h2 id="token-gerado" className="font-semibold text-text">
        Token gerado — copie agora
      </h2>

      <div className="mt-2 flex items-center gap-3 rounded border border-border bg-surface p-3">
        <p className="flex-1 break-all font-mono text-lg">{dados.token}</p>

        <button
          type="button"
          onClick={copiar}
          aria-label={copiado ? "Token copiado" : "Copiar token"}
          title={copiado ? "Copiado!" : "Copiar"}
          className="shrink-0 rounded p-2 hover:bg-black/5"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {copiado ? (
              <path d="M20 6 9 17l-5-5" />
            ) : (
              <>
                <rect x="9" y="9" width="11" height="11" rx="2" />
                <path d="M5 15V5a1 1 0 0 1 1-1h10" />
              </>
            )}
          </svg>
        </button>
      </div>

      <p className="mt-2 text-sm text-text-secondary">
        Emitido para {dados.emitido_para}; expira em {dataHora(dados.expira_em)}
        . Ele não será exibido novamente.
      </p>

      <button
        type="button"
        onClick={onFechar}
        className="mt-3 text-sm font-medium text-text underline"
      >
        Fechar
      </button>
    </section>
  );
}

export default TokenGerado;
