export function mensagemDoErro(
  erro: unknown,
  padrao = "Não foi possível concluir a operação.",
): string {
  return erro instanceof Error && erro.message ? erro.message : padrao;
}
