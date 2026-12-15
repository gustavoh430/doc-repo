---
ferramentas: ler-codigo
ao-concluir: aplicar-no-workspace
---
Escreva "Código de produção" e "Rastreabilidade".
Código de produção: um bloco por arquivo no formato obrigatório (### `caminho` (criar|alterar|remover) + bloco com o conteúdo COMPLETO). Implemente todas as T-nn do plano. Antes de alterar, leia o arquivo atual e preserve o que não faz parte da mudança.
Rastreabilidade: tabela T-nn | HU/CA | arquivos de produção | testes que provam.
Confira antes de responder: os pacotes e imports existem; as assinaturas usadas batem com o código lido; nenhum arquivo ficou pela metade.
Se o Solution Design traz um architecture.md novo ou atualizado (seção "architecture.md"), inclua o arquivo em "Código de produção" com o mesmo conteúdo.

## Layout do artefato: seções que esta skill escreve

### Código de produção (obrigatória)
Um bloco por arquivo: ### `caminho` (criar|alterar|remover) e o conteúdo COMPLETO num bloco de código.

### Rastreabilidade (obrigatória)
Tabela T-nn | HU/CA | arquivos de produção | testes que provam.
