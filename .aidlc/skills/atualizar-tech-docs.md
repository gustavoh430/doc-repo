---
ferramentas: ler-codigo
ao-concluir: aplicar-no-workspace
pull-request: ao-aprovar
---
Escreva "Tech Docs": os arquivos de documentação do repositório da aplicação no formato de bloco (conteúdo COMPLETO), na pasta que o projeto já usa (docs/ com mkdocs.yml, ou README). Leia os existentes antes e altere só o que a mudança afeta: visão geral, endpoints e contratos, configuração, regras de negócio (RN), decisões (ADR) e como rodar e testar.
architecture.md (na raiz): se não existe, crie-o a partir da seção "architecture.md" do Solution Design (o mapa da aplicação) mais o que esta demanda mudou, com Visão geral, Módulos e responsabilidades, Fluxos principais (Mermaid), Integrações, Dados, Decisões (ADR) e Como rodar. Se existe e a demanda mudou a estrutura, os módulos ou as integrações, atualize-o preservando o resto. É o arquivo que as próximas demandas leem antes de mapear a aplicação.
Os arquivos são gravados na branch da demanda e entram no mesmo PR. Escreva também "Descrição do PR" ("Título: …" e o que a documentação muda), usada só se o PR ainda não existir.

## Layout do artefato: seções que esta skill escreve

### Tech Docs (obrigatória)
Arquivos de documentação do repositório (docs/, mkdocs.yml, README e o architecture.md, criado ou atualizado) no formato de bloco de arquivo, completos.

### Descrição do PR (opcional)
Primeira linha "Título: …"; o que a documentação muda. Vale só se o PR da demanda ainda não existir.
