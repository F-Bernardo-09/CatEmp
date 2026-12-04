import type { TokenAcesso } from "../../schemas/token";
import { dataHora } from "../../utils/dataHora";

interface TabelaTokensProps {
  tokens: TokenAcesso[];
  carregando: boolean;
  onRevogar: (token: TokenAcesso) => void;
}

function situacaoToken(token: TokenAcesso): string {
  if (token.revogado_em) return "Revogado";
  if (token.usado_em) return "Usado";
  if (new Date(token.expira_em).getTime() <= Date.now()) return "Vencido";
  return "Disponível";
}

function TabelaTokens({ tokens, carregando, onRevogar }: TabelaTokensProps) {
  return (
    <section aria-labelledby="lista-tokens">
      <h2 id="lista-tokens" className="mb-3 text-lg font-semibold text-text">
        Tokens emitidos
      </h2>
      {carregando ? (
        <p role="status" className="text-sm text-text-secondary">
          Carregando tokens...
        </p>
      ) : tokens.length === 0 ? (
        <p className="text-sm text-text-secondary">Nenhum token emitido.</p>
      ) : (
        <div className="overflow-x-auto rounded-card border border-border bg-card">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-surface">
              <tr>
                <th className="p-3 font-semibold">Emitido para</th>
                <th className="p-3 font-semibold">Situação</th>
                <th className="p-3 font-semibold">Expira em</th>
                <th className="p-3 font-semibold">Criado em</th>
                <th className="p-3 font-semibold">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {tokens.map((token) => {
                const situacao = situacaoToken(token);
                return (
                  <tr key={token.id}>
                    <td className="p-3">{token.emitido_para}</td>
                    <td className="p-3">{situacao}</td>
                    <td className="p-3">{dataHora(token.expira_em)}</td>
                    <td className="p-3">{dataHora(token.criado_em)}</td>
                    <td className="p-3">
                      {situacao === "Disponível" && (
                        <button
                          type="button"
                          onClick={() => onRevogar(token)}
                          className="font-medium text-red-700 underline"
                        >
                          Revogar
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default TabelaTokens;
