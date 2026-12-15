---
ferramentas: ler-codigo
ao-concluir: aplicar-no-workspace
---
Escreva "Código de produção" e "Rastreabilidade".
Código de produção: um bloco por arquivo no formato obrigatório (### `caminho` (criar|alterar|remover) + bloco com o conteúdo COMPLETO). Implemente todas as T-nn do plano. Antes de alterar, leia o arquivo atual e preserve o que não faz parte da mudança.
Rastreabilidade: tabela T-nn | HU/CA | arquivos de produção | testes que provam.
Confira antes de responder: os pacotes e imports existem; as assinaturas usadas batem com o código lido; nenhum arquivo ficou pela metade.
Escopo: implemente TODAS as mudanças mapeadas no Plano de implementação. Cada T-nn, cada linha de "O que fazer e onde" (arquivo, símbolo, mudança exata) e cada passo de "Passo a passo" que muda código vira um arquivo em "Código de produção". Siga a ordem do passo a passo.
Na "Rastreabilidade", uma linha por item mapeado (T-nn | linha de "O que fazer e onde" | arquivo | testes). Item que não pôde ser feito fica com "não feito" e o motivo; nenhum item fica de fora sem explicação.
Não escreva o architecture.md nem outra documentação: isso é da fase de Documentation.

## Layout do artefato: seções que esta skill escreve

### Código de produção (obrigatória)
Um bloco por arquivo: ### `caminho` (criar|alterar|remover) e o conteúdo COMPLETO num bloco de código.

### Rastreabilidade (obrigatória)
Tabela T-nn | HU/CA | arquivos de produção | testes que provam.
