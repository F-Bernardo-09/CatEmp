import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import * as authService from "../services/auth";
import type { Usuario } from "../types/database";

interface AuthContextData {
  usuario: User | null;
  perfil: Usuario | null;
  carregando: boolean;
  /** Sessão válida E perfil ativo. A segurança real continua nas políticas RLS. */
  autenticado: boolean;
  entrar: (email: string, senha: string) => Promise<Usuario>;
  sair: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextData | undefined>(
  undefined,
);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [usuario, setUsuario] = useState<User | null>(null);
  const [perfil, setPerfil] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(true);

  // Espelho síncrono do perfil e contador para descartar respostas antigas.
  const perfilAtual = useRef<Usuario | null>(null);
  const requisicaoPerfil = useRef(0);

  const definirPerfil = useCallback((novo: Usuario | null) => {
    perfilAtual.current = novo;
    setPerfil(novo);
  }, []);

  useEffect(() => {
    let ativo = true;
    let temporizador: ReturnType<typeof setTimeout>;

    async function carregarUsuario(usuarioAuth: User | null) {
      if (!ativo) return;

      const idRequisicao = ++requisicaoPerfil.current;
      const vigente = () => ativo && idRequisicao === requisicaoPerfil.current;

      setUsuario(usuarioAuth);

      if (!usuarioAuth) {
        definirPerfil(null);
        setCarregando(false);
        return;
      }

      // Mesmo usuário (ex.: evento ao voltar para a aba): atualiza sem
      // ligar "carregando", para os guards não desmontarem a página.
      const jaCarregado = perfilAtual.current?.id === usuarioAuth.id;
      if (!jaCarregado) setCarregando(true);

      try {
        const dadosPerfil = await authService.obterPerfil(usuarioAuth.id);
        if (vigente()) definirPerfil(dadosPerfil);
      } catch (erro) {
        console.error("Erro ao carregar perfil:", erro);
        if (vigente() && !jaCarregado) definirPerfil(null);
      } finally {
        if (vigente()) setCarregando(false);
      }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_evento, sessao) => {
      clearTimeout(temporizador);

      // O setTimeout é intencional: chamar o Supabase de dentro deste
      // callback pode causar deadlock. Não remover.
      temporizador = setTimeout(() => {
        void carregarUsuario(sessao?.user ?? null);
      }, 0);
    });

    return () => {
      ativo = false;
      clearTimeout(temporizador);
      subscription.unsubscribe();
    };
  }, [definirPerfil]);

  const entrar = useCallback(
    async (email: string, senha: string): Promise<Usuario> => {
      const sessao = await authService.entrar(email, senha);

      requisicaoPerfil.current++; // invalida carregamentos em andamento
      setUsuario(sessao.usuario);
      definirPerfil(sessao.perfil);
      setCarregando(false);

      return sessao.perfil;
    },
    [definirPerfil],
  );

  const sair = useCallback(async () => {
    await authService.sair();
  }, []);

  const valor = useMemo<AuthContextData>(
    () => ({
      usuario,
      perfil,
      carregando,
      autenticado: usuario !== null && perfil?.situacao === "ativa",
      entrar,
      sair,
    }),
    [usuario, perfil, carregando, entrar, sair],
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}
