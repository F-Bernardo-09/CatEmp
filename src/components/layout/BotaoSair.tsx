import { useState } from "react";
import { useNavigate } from "react-router";

import { useAuth } from "../../hooks/useAuth";
import Button from "../ui/Button";
import IconeSair from "../ui/IconeSair";
import ModalConfirmacao from "../ui/ModalConfirmacao";

interface BotaoSairProps {
  fundoEscuro?: boolean;
}

function BotaoSair({ fundoEscuro = false }: BotaoSairProps) {
  const { sair } = useAuth();
  const navegar = useNavigate();
  const [confirmando, setConfirmando] = useState(false);
  const [saindo, setSaindo] = useState(false);
  const [erro, setErro] = useState("");

  function abrir() {
    setErro("");
    setConfirmando(true);
  }

  async function confirmar() {
    setSaindo(true);
    setErro("");

    try {
      await sair();
      // O modal permanece em "Saindo..." até a tela ser desmontada,
      // evitando mostrar a página protegida por um instante.
      navegar("/entrar", { replace: true });
    } catch (erroSaida) {
      console.error("Erro ao sair da sessão:", erroSaida);
      setErro("Não foi possível sair da sessão. Tente novamente.");
      setSaindo(false);
    }
  }

  return (
    <>
      <Button
        variante={fundoEscuro ? "perigoContornoInverso" : "perigoContorno"}
        tamanho="sm"
        onClick={abrir}
      >
        <IconeSair />
        Sair
      </Button>

      <ModalConfirmacao
        aberto={confirmando}
        titulo="Sair da sessão"
        textoConfirmar="Sair"
        textoCarregando="Saindo..."
        carregando={saindo}
        erro={erro}
        onConfirmar={() => void confirmar()}
        onCancelar={() => setConfirmando(false)}
      >
        Você realmente quer sair? Será preciso entrar novamente para acessar sua
        conta.
      </ModalConfirmacao>
    </>
  );
}

export default BotaoSair;
