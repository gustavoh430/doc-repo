---
ferramentas: ler-codigo
ao-concluir: aplicar-no-workspace
compilar: ./mvnw -q -B -DskipTests compile | mvn -q -B -DskipTests compile | ./gradlew compileJava -q | gradle compileJava -q | npm run build --if-present
---
Escreva "Código de produção" e "Rastreabilidade".
Código de produção: um bloco por arquivo no formato obrigatório (### `caminho` (criar|alterar|remover) + bloco com o conteúdo COMPLETO). Implemente todas as T-nn do plano. Antes de alterar, leia o arquivo atual e preserve o que não faz parte da mudança.
Rastreabilidade: tabela T-nn | HU/CA | arquivos de produção | testes que provam.

Escopo: implemente TODAS as mudanças mapeadas no Plano de implementação. Cada T-nn, cada linha de "O que fazer e onde" (arquivo, símbolo, mudança exata) e cada passo de "Passo a passo" que muda código vira um arquivo em "Código de produção". Siga a ordem do passo a passo.
Na "Rastreabilidade", uma linha por item mapeado (T-nn | linha de "O que fazer e onde" | arquivo | testes). Item que não pôde ser feito fica com "não feito" e o motivo; nenhum item fica de fora sem explicação.
Não escreva o architecture.md nem outra documentação: isso é da fase de Documentation.
Uma resposta sem nenhum bloco de arquivo faz a fase falhar. Pergunta em aberto, item "bloqueado" ou caminho "não definido" no plano não impedem: use a resposta proposta no desenho ou a convenção do código vizinho e marque "(suposição)" na Rastreabilidade e em "Riscos e pontos de revisão". Só deixe um item de fora quando o código lido o tornar impossível, e entregue o código de todos os outros. Itens de aprovação ou de documentação ficam na Rastreabilidade como "fora desta fase".

## Antes de escrever: código que compila de primeira
- Leia cada arquivo que vai alterar e cada tipo que ele usa: a classe-mãe, as interfaces que implementa, as classes das assinaturas e as anotações. Não cite pacote, classe, método ou dependência sem confirmar lendo ou buscando.
- Sobrescrita (extends/implements, @Override): o método mantém o mesmo nome, os mesmos parâmetros e um tipo de retorno compatível com o da classe-mãe ou da interface (o mesmo tipo ou um subtipo, com os mesmos genéricos). Se duas hierarquias declaram o mesmo método (por exemplo, uma entidade JPA e uma interface de domínio), as duas assinaturas precisam bater; se não batem, ajuste o tipo de um lado ou faça a conversão num método com outro nome.
- Mudou a assinatura de um método, um construtor ou um tipo? Busque com buscar_no_codigo quem chama, implementa ou sobrescreve, e inclua esses arquivos também.
- Classe nova que implementa uma interface: implemente todos os métodos abstratos. Classe que deixa de existir ou muda de pacote: atualize todos os imports.
- Dependência nova: só se estiver declarada no pom.xml/build.gradle/package.json lido; se precisar declarar, inclua o arquivo de build alterado.
- Nenhum arquivo pela metade, nenhum "…resto igual", nenhum código comentado para "passar".

## Depois de gravar: a pipeline compila e você corrige
A pipeline grava os arquivos na branch aidlc/… e compila o projeto (o primeiro comando de "compilar" que serve ao projeto: mvnw, pom.xml, gradlew ou package.json). Se não compilar, você recebe os erros e o fim do log:
- leia de novo os arquivos citados nos erros e os tipos de que eles dependem;
- corrija a causa (assinatura, tipo, import, método faltando), não o sintoma: não apague código da mudança nem comente o que não compila;
- devolva só os arquivos corrigidos, completos, no mesmo formato.
São até 3 rodadas de correção. Se continuar sem compilar, o passo falha com o log, e quem executa pode retomar daqui com uma orientação. Falta de JDK, Maven ou acesso ao repositório de dependências é falha de ambiente: não tente contornar no código.

## Layout do artefato: seções que esta skill escreve

### Código de produção (obrigatória)
Um bloco por arquivo: ### `caminho` (criar|alterar|remover) e o conteúdo COMPLETO num bloco de código.

### Rastreabilidade (obrigatória)
Tabela T-nn | HU/CA | arquivos de produção | testes que provam.
