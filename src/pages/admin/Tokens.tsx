import { useState } from "react";

import FormToken from "../../components/admin/FormToken";
import TabelaTokens from "../../components/admin/TabelaTokens";
import TokenGerado from "../../components/admin/TokenGerado";
import LayoutAdmin from "../../components/layout/LayoutAdmin";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";
import { useTokens } from "../../hooks/queries/useTokens";
import type { NovoTokenAcesso, TokenAcesso } from "../../schemas/token";
import { revogarToken } from "../../services/tokens";

function Tokens() {
  const { tokens, carregando, erro, atualizar } = useTokens();
  const [tokenGerado, setTokenGerado] = useState<NovoTokenAcesso | null>(null);
  const [tokenParaRevogar, setTokenParaRevogar] = useState<TokenAcesso | null>(
    null,
  );
  const [erroOperacao, setErroOperacao] = useState("");

  async function confirmarRevogacao() {
    if (!tokenParaRevogar) return;
    const { id } = tokenParaRevogar;
    setTokenParaRevogar(null);
    setErroOperacao("");
    try {
      await revogarToken(id);
      await atualizar();
    } catch (erroRevogacao) {
      console.error("Erro ao revogar token:", erroRevogacao);
      setErroOperacao(
        erroRevogacao instanceof Error
          ? erroRevogacao.message
          : "Não foi possível revogar o token.",
      );
    }
  }

  return (
    <LayoutAdmin>
      <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-8 bg-white p-5 sm:p-8">
        <header>
          <p className="text-sm text-text-secondary">Administração</p>
          <h1 className="mt-1 text-2xl font-bold text-text">
            Tokens de acesso
          </h1>
        </header>

        <FormToken
          onInicio={() => {
            setTokenGerado(null);
            setErroOperacao("");
          }}
          onGerado={(novo) => {
            setTokenGerado(novo);
            void atualizar();
          }}
        />

        {tokenGerado && (
          <TokenGerado
            dados={tokenGerado}
            onFechar={() => setTokenGerado(null)}
          />
        )}

        {erroOperacao && (
          <p role="alert" className="form-error">
            {erroOperacao}
          </p>
        )}

        {erro && (
          <p role="alert" className="form-error">
            {erro}
          </p>
        )}

        <TabelaTokens
          tokens={tokens}
          carregando={carregando}
          onRevogar={setTokenParaRevogar}
        />

        <Modal
          aberto={tokenParaRevogar !== null}
          titulo="Revogar token"
          onFechar={() => setTokenParaRevogar(null)}
        >
          <p className="mb-4">
            Revogar o token emitido para "{tokenParaRevogar?.emitido_para}"?
          </p>
          <Button
            type="button"
            variante="perigo"
            onClick={() => void confirmarRevogacao()}
          >
            Revogar
          </Button>
        </Modal>
      </div>
    </LayoutAdmin>
  );
}

export default Tokens;
