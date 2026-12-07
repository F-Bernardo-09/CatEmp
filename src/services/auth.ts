import { supabase } from "../lib/supabase";
import type { Usuario } from "../types/database";

/** Encerra só a sessão deste dispositivo, sem derrubar as outras. */
async function encerrarSessaoLocal() {
  const { error } = await supabase.auth.signOut({ scope: "local" });
  if (error) throw error;
}

export async function entrar(email: string, senha: string) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password: senha,
  });

  if (error) {
    throw error;
  }

  let perfil: Usuario | null;

  try {
    perfil = await obterPerfil(data.user.id);
  } catch (erroPerfil) {
    // Evita sessão órfã: o login funcionou, mas o app não conseguiu seguir.
    await supabase.auth.signOut({ scope: "local" });
    throw erroPerfil;
  }

  if (!perfil || perfil.situacao !== "ativa") {
    await encerrarSessaoLocal();
    throw new Error("A conta não possui um perfil ativo.");
  }

  return { usuario: data.user, perfil };
}

export async function sair() {
  await encerrarSessaoLocal();
}

export async function obterSessao() {
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw error;
  }

  return data.session;
}

export async function obterPerfil(usuarioId: string): Promise<Usuario | null> {
  const { data, error } = await supabase
    .from("usuarios")
    .select("*")
    .eq("id", usuarioId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}
