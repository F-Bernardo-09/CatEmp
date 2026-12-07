import { useState } from "react";

import FormToken from "../../components/admin/FormToken";
import TabelaTokens from "../../components/admin/TabelaTokens";
import TokenGerado from "../../components/admin/TokenGerado";
import LayoutAdmin from "../../components/layout/LayoutAdmin";
import Alerta from "../../components/ui/Alerta";
import ModalConfirmacao from "../../components/ui/ModalConfirmacao";
import { useTokens } from "../../hooks/queries/useTokens";
import type { NovoTokenAcesso, TokenAcesso } from "../../schemas/token";
import { revogarToken } from "../../services/tokens";

function Tokens() {
  const { tokens, carregando, erro, atualizar } = useTokens();
  const [tokenGerado, setTokenGerado] = useState<NovoTokenAcesso | null>(null);
  const [tokenParaRevogar, setTokenParaRevogar] = useState<TokenAcesso | null>(
    null,
  );
  const [revogando, setRevogando] = useState(false);
  const [erroRevogacao, setErroRevogacao] = useState("");

  function abrirRevogacao(token: TokenAcesso) {
    setErroRevogacao("");
    setTokenParaRevogar(token);
  }

  async function confirmarRevogacao() {
    if (!tokenParaRevogar) return;

    setRevogando(true);
    setErroRevogacao("");

    try {
      await revogarToken(tokenParaRevogar.id);
    } catch (erroOperacao) {
      console.error("Erro ao revogar token:", erroOperacao);
      setErroRevogacao("Não foi possível revogar o token. Tente novamente.");
      setRevogando(false);
      return;
    }

    setRevogando(false);
    setTokenParaRevogar(null);
    void atualizar();
  }

  return (
    <LayoutAdmin>
      <div className="page">
        <header>
          <p className="page-eyebrow">Administração</p>
          <h1 className="page-title">Tokens de acesso</h1>
        </header>

        <FormToken
          onInicio={() => setTokenGerado(null)}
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

        {erro && <Alerta>{erro}</Alerta>}

        <TabelaTokens
          tokens={tokens}
          carregando={carregando}
          onRevogar={abrirRevogacao}
        />

        <ModalConfirmacao
          aberto={tokenParaRevogar !== null}
          titulo="Revogar token"
          textoConfirmar="Revogar"
          textoCarregando="Revogando..."
          variante="perigo"
          carregando={revogando}
          erro={erroRevogacao}
          onConfirmar={() => void confirmarRevogacao()}
          onCancelar={() => setTokenParaRevogar(null)}
        >
          Revogar o token emitido para{" "}
          <strong>{tokenParaRevogar?.emitido_para}</strong>?
        </ModalConfirmacao>
      </div>
    </LayoutAdmin>
  );
}

export default Tokens;
