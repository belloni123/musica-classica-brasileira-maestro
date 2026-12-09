export const savedSearchKeys = ["compositor","titulo","q","nacionalidade","estado_nascimento","regiao_brasileira","nascimento_de","nascimento_ate","falecimento_de","falecimento_ate","genero","composicao_de","composicao_ate","duracao_de","duracao_ate","formacao","solista_instrumental","solista_vocal","coro","sem_coro","com_gravacao","sem_gravacao","solista","qtd_flautas","op_flautas","qtd_oboes","op_oboes","qtd_clarinetes","op_clarinetes","qtd_fagotes","op_fagotes","qtd_trompas","op_trompas","qtd_trompetes","op_trompetes","qtd_trombones","op_trombones","qtd_tubas","op_tubas","qtd_timpanos","op_timpanos","qtd_percussao","op_percussao","qtd_harpa","op_harpa"];

export function savedSearchUrl(parameters: Record<string, unknown>) {
  const query = new URLSearchParams();
  for (const key of savedSearchKeys) {
    const value = parameters[key];
    if (typeof value === "string" && value.length <= 100) query.set(key, value);
  }
  return `${parameters.path === "/busca-avancada" ? "/busca-avancada" : "/buscar"}?${query.toString()}`;
}
