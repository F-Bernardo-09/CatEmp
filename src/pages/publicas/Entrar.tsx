import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router";

import Button from "../../components/ui/Button";
import Erro from "../../components/ui/Erro";
import Input from "../../components/ui/Input";
import { useAuth } from "../../hooks/useAuth";

/** Aceita só caminhos internos, para não virar redirecionamento aberto. */
function destinoSeguro(valor: unknown): string | null {
  return typeof valor === "string" &&
    valor.startsWith("/") &&
    !valor.startsWith("//")
    ? valor
    : null;
}

function Entrar() {
  const { entrar } = useAuth();
  const navegar = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    setErro("");
    setCarregando(true);

    try {
      const perfil = await entrar(email, senha);
      const origem = destinoSeguro(
        (location.state as { de?: unknown } | null)?.de,
      );
      const padrao = perfil.papel === "admin" ? "/admin/tokens" : "/painel";

      navegar(origem ?? padrao, { replace: true });
    } catch (erroLogin) {
      console.error("Erro ao entrar:", erroLogin);
      setErro(
        erroLogin instanceof Error &&
          erroLogin.message === "A conta não possui um perfil ativo."
          ? "Não foi possível acessar esta conta. Tente novamente ou fale com o suporte."
          : "Não foi possível entrar. Verifique seu e-mail e senha ou tente novamente.",
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-page p-6">
      <section className="w-full max-w-md rounded-card bg-surface p-8 shadow-lg sm:p-10">
        <header className="mb-8 text-center">
          <h1 className="mb-8 text-3xl font-bold tracking-tight text-text">
            CATEMP
          </h1>

          <h2 className="text-2xl font-semibold text-text">Bem-vindo!</h2>

          <p className="mt-2 text-sm text-text-secondary">
            Faça login para gerenciar sua loja.
          </p>
        </header>

        <form onSubmit={aoEnviar} className="flex flex-col gap-5">
          <div className="form-field">
            <label htmlFor="email" className="form-label">
              E-mail
            </label>

            <Input
              id="email"
              type="email"
              value={email}
              onChange={(evento) => setEmail(evento.target.value)}
              placeholder="Digite seu e-mail"
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="senha" className="form-label">
              Senha
            </label>

            <Input
              id="senha"
              type="password"
              value={senha}
              onChange={(evento) => setSenha(evento.target.value)}
              placeholder="Digite sua senha"
              required
            />
          </div>

          {erro && <Erro mensagem={erro} />}

          <div className="pt-2">
            <Button type="submit" larguraTotal disabled={carregando}>
              {carregando ? "Entrando..." : "Entrar"}
            </Button>
          </div>
        </form>
      </section>
    </main>
  );
}

export default Entrar;
