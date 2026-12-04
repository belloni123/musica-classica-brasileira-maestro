# Brasil Orquestral — instruções para o Claude

Leia `docs/claude-code.md` antes de trabalhar. Fale com o Thiago em português do Brasil, em linguagem simples.

## "Publique" / "faça o deploy"

Quando o Thiago pedir para publicar, faça tudo, sem pedir comandos a ele:

1. Na branch de trabalho, rode `corepack pnpm install --frozen-lockfile --ignore-scripts`, `lint`, `typecheck`, `test` e `build`.
2. Aplique antes, no Supabase (projeto `zuurafmoyyjhtshvomey`), as migrações novas de `sql/migrations/`. Use arquivos com a mesma versão registrada no banco e faça cópia de segurança antes de mudar dados existentes.
3. Abra ou atualize o pull request e faça o merge na `main` (squash).
4. **Dispare a publicação no Coolify.** Em 01/12 o merge passou a disparar a publicação sozinho; confira se já há um deploy na fila e, se não houver, dispare.
   - Painel: `https://coolify.agenciab16.com.br`. Aplicação `y14mhnt5l4w78nflg4uu45i9` (domínio `brasilorquestral.com`; o antigo `obras.maestrothiagosantos.com.br` continua ativo).
   - `POST https://coolify.agenciab16.com.br/api/v1/deploy` com `{"uuid":"y14mhnt5l4w78nflg4uu45i9","force":false}`. O token fica salvo como segredo de rede do ambiente e o proxy o injeta. Nunca peça o token nem o grave em arquivo.
   - Acompanhe `GET /api/v1/deployments/<deployment_uuid>` até `finished` ou `failed`. Um build leva de 10 a 15 minutos. Se falhar, leia os registros, corrija e publique de novo.
5. Confirme que o commit publicado é o da `main` e diga ao Thiago o que mudou no ar.

## Regras de conteúdo combinadas com o Thiago

- **Nunca oferecer filtro ou opção "com cordas / sem cordas".** Repertório orquestral tem cordas, sempre. As cordas aparecem só como "cordas" na fórmula e "Cordas" na lista de instrumentos.
- **Toda correção vale nos dois lugares: plataforma e planilha.** Título, duração, observações, gravações, links de material, fórmula ou retirada de obra: atualize o Supabase **e** a linha da obra na aba "Base de Dados" da planilha (`1ppUFSkFjlpehXG3xtXM9dcziFFaI1tRx_CF2c17GS_M`). Colunas úteis: B título, C subtítulo, K fórmula, L duração, S gravações, W notas de trabalho, X observações sobre a obra, Y edição disponível, Z link da partitura.
