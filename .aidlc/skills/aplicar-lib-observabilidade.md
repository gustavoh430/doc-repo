---
ferramentas: ler-codigo
ao-concluir: aplicar-no-workspace
---
Escreva "Observabilidade aplicada". Use a biblioteca de observabilidade que o projeto ou o architecture.md indica (leia as dependências e a configuração); se nenhuma está indicada, use OpenTelemetry e marque "(suposição)".
- Instrumente o que a mudança tocou: logs estruturados com o id de correlação, métricas de negócio e técnicas (contador, latência) e spans nos pontos de integração. Sem dados pessoais em logs e atributos.
- Grave os arquivos alterados no formato de bloco (conteúdo COMPLETO). Se o arquivo já aparece em outra seção do rascunho, devolva também essa seção inteira com o bloco atualizado ali.
- Liste o que foi instrumentado e onde (arquivo, método), e a configuração necessária por ambiente.

## Layout do artefato: seções que esta skill escreve

### Observabilidade aplicada (opcional)
Biblioteca de observabilidade, o que foi instrumentado (logs, métricas, traces) e onde; arquivos no formato de bloco.
