# Implementation Plan · CORE-3

## Tarefas

> **Repositório:** `loginproject` (owner e URL não informados). Q-1 e Q-2 estão pendentes; os nomes e caminhos das portas, dos casos de uso e dos adaptadores ainda não foram definidos no desenho aprovado. As tarefas de refatoração ficam bloqueadas até T-01; não criar componentes com nomes presumidos.

### T-01 — Aprovar critérios e referências que bloqueiam a implementação

- **Objetivo:** obter aprovação de PO e TL para Q-1 (critérios observáveis e validação de arquitetura hexagonal e SOLID) e Q-2 (referência de comportamento e casos de comparação). Registrar também a resposta de Q-3 e seu impacto.
- **Atende:** HU-01, HU-02, HU-03; CA-01.1, CA-01.2, CA-02.1, CA-02.2, CA-03.1, CA-03.2; RN-1.
- **ADR:** ADR-01, ADR-02, ADR-03, ADR-04.
- **Arquivos:** alterar `architecture.md`.
- **Pronto quando:** Q-1 e Q-2 estiverem respondidas e aprovadas; `architecture.md` registrar os critérios, a referência e os casos de verificação, além dos nomes, responsabilidades e caminhos acordados para os componentes propostos. Q-3 estiver respondida ou registrada como pendente, com impacto avaliado. Se Q-1 ou Q-2 permanecer sem resposta, não iniciar a refatoração nem declarar as histórias correspondentes verificáveis.
- **Depende de:** nenhuma.
- **Estimativa:** M.

### T-02 — Caracterizar o comportamento de referência

- **Objetivo:** adicionar testes para os casos aprovados em Q-2, cobrindo os comportamentos observáveis aplicáveis a cadastro, autenticação, consulta e alteração de autoridade, sem modificar a aplicação.
- **Atende:** HU-03; CA-03.1, CA-03.2; RN-1; RNF-01, RNF-02.
- **ADR:** ADR-02.
- **Arquivos:** alterar `src/test/java/com/project/loginproject/LoginprojectApplicationTests.java`. Os fluxos existentes a caracterizar estão em `src/main/java/com/project/loginproject/resources/UsersResource.java` e `src/main/java/com/project/loginproject/services/UsersService.java`.
- **Pronto quando:** os casos definidos em Q-2 tiverem testes executáveis que falhem diante de uma diferença observável prevista nesses casos; a execução e eventuais pré-requisitos de ambiente estiverem registrados. Não alterar a lógica para fazer os testes passarem.
- **Depende de:** T-01.
- **Estimativa:** M.

### T-03 — Definir os limites de entrada e os casos de uso de usuário

- **Objetivo:** criar os componentes de aplicação aprovados em T-01 para as operações de usuário hoje coordenadas por `UsersService`, preservando a lógica existente. Não fixar nomes ou pacotes antes da decisão registrada em T-01.
- **Atende:** HU-01, HU-02, HU-03; CA-01.1, CA-01.2, CA-02.1, CA-02.2; RN-1.
- **ADR:** ADR-01, ADR-03, ADR-04.
- **Arquivos:** alterar `src/main/java/com/project/loginproject/services/UsersService.java`; criar os arquivos de portas de entrada e casos de uso nos caminhos acordados e registrados em `architecture.md` na T-01 (caminhos ainda não definidos no desenho aprovado).
- **Pronto quando:** os limites e dependências desses componentes atenderem aos critérios aprovados em Q-1; as operações existentes continuarem com o comportamento de referência coberto por T-02.
- **Depende de:** T-01, T-02.
- **Estimativa:** M.

### T-04 — Encapsular a persistência atrás das portas aprovadas

- **Objetivo:** implementar os limites de saída e os adaptadores de persistência definidos em T-01, conectando-os aos casos de uso. Preservar as entidades, operações de repositório e inicialização de papéis; não introduzir mudanças intencionais no esquema ou nos dados.
- **Atende:** HU-01, HU-02, HU-03; CA-01.1, CA-01.2, CA-02.1, CA-02.2, CA-03.1; RN-1; RNF-02.
- **ADR:** ADR-01, ADR-02, ADR-04.
- **Arquivos:** alterar `src/main/java/com/project/loginproject/repositories/UsersRepository.java`, `src/main/java/com/project/loginproject/repositories/RolesRepository.java` e `src/main/java/com/project/loginproject/config/config.java`, somente se necessário aos limites aprovados; criar portas e adaptadores nos caminhos registrados em `architecture.md` na T-01 (caminhos ainda não definidos no desenho aprovado).
- **Pronto quando:** os casos de uso acessarem a persistência pelos limites aprovados; a inicialização em `config.run` continuar salvando os papéis `ADMIN` e `USER`; testes de T-02 e de inicialização passarem; não houver mudança intencional de esquema ou dados persistidos.
- **Depende de:** T-03.
- **Estimativa:** M.

### T-05 — Preservar e integrar o carregamento de usuário para segurança

- **Objetivo:** aplicar os limites de segurança aprovados em T-01 ao carregamento de usuário e autoridades usado por Spring Security, sem alterar o fluxo de autenticação ou autorização observado.
- **Atende:** HU-01, HU-02, HU-03; CA-01.1, CA-01.2, CA-02.1, CA-02.2, CA-03.1, CA-03.2; RN-1; RNF-01.
- **ADR:** ADR-01, ADR-02, ADR-04.
- **Arquivos:** alterar `src/main/java/com/project/loginproject/security/ImpUserDetailsService.java`; criar ou alterar os componentes de segurança e portas de saída nos caminhos definidos em T-01 (caminhos ainda não definidos no desenho aprovado).
- **Pronto quando:** o carregamento de usuário e autoridades seguir os limites aprovados em Q-1 e permanecer compatível com os casos de referência aplicáveis de T-02; os testes de T-02 passarem.
- **Depende de:** T-03, T-04.
- **Estimativa:** M.

### T-06 — Delegar os endpoints atuais aos limites de entrada

- **Objetivo:** alterar `UsersResource` para encaminhar as operações aos componentes definidos em T-01, mantendo os endpoints, DTOs, respostas e o fluxo de autenticação/JWT compatíveis com a referência de Q-2.
- **Atende:** HU-01, HU-02, HU-03; CA-01.1, CA-01.2, CA-02.1, CA-02.2, CA-03.1, CA-03.2; RN-1; RNF-01, RNF-02.
- **ADR:** ADR-01, ADR-02, ADR-04.
- **Arquivos:** alterar `src/main/java/com/project/loginproject/resources/UsersResource.java`; preservar a compatibilidade de `src/main/java/com/project/loginproject/dto/AuthResponseDTO.java`, `src/main/java/com/project/loginproject/dto/LoginDto.java` e `src/main/java/com/project/loginproject/dto/SetAuthoritiesDTO.java`. Criar ou alterar portas de entrada nos caminhos definidos em T-01 (caminhos ainda não definidos no desenho aprovado).
- **Pronto quando:** `POST /login/signup`, `POST /login/signin`, `GET /login/{email}` e `POST /login/authorities` mantiverem o comportamento definido na referência de Q-2; todos os testes de T-02 passarem.
- **Depende de:** T-03, T-04, T-05.
- **Estimativa:** M.

### T-07 — Validar os critérios e atualizar o mapa arquitetural

- **Objetivo:** executar os checklists aprovados em Q-1, comparar os casos aprovados em Q-2 e documentar a estrutura efetivamente implementada.
- **Atende:** HU-01, HU-02, HU-03; CA-01.1, CA-01.2, CA-02.1, CA-02.2, CA-03.1, CA-03.2; RN-1; RNF-01, RNF-03.
- **ADR:** ADR-01, ADR-02, ADR-03, ADR-04.
- **Arquivos:** alterar `architecture.md`; executar os testes em `src/test/java/com/project/loginproject/LoginprojectApplicationTests.java` e os demais testes criados em T-02.
- **Pronto quando:** houver 0 critérios não atendidos nos checklists aprovados em Q-1 e 0 diferenças nos casos aprovados em Q-2. Qualquer critério não atendido ou diferença impede a aprovação, conforme CA-01.2, CA-02.2 e CA-03.2. A documentação refletir os componentes e fluxos reais, sem declarar conformidade sem evidências.
- **Depende de:** T-06.
- **Estimativa:** M.

## Sequência e paralelismo

- **Onda 1:** T-01. Resolver os bloqueios de Q-1 e Q-2 antes de definir os novos tipos e caminhos. Q-3 deve ser registrada e considerada antes de decisões que afetem dados ou segurança.
- **Onda 2:** T-02, após T-01. A referência de comportamento deve existir antes de qualquer refatoração.
- **Onda 3:** T-03.
- **Onda 4:** T-04, após os limites de aplicação de T-03 estarem definidos.
- **Onda 5:** T-05, após os limites de entrada e saída estarem conectados.
- **Onda 6:** T-06, após a refatoração e os testes de compatibilidade.

Não há paralelismo seguro entre T-03, T-04 e T-05: cada etapa depende dos limites e chamadas estabelecidos pela anterior. T-02 também não pode ser concluída antes da aprovação dos casos em Q-2.

## Pontos de atenção

- **Compatibilidade:** RN-1, ADR-02 e RNF-02 vedam alterar a lógica e os contratos observáveis. Preservar os quatro endpoints atuais e suas respostas conforme a referência de Q-2; não usar a refatoração para corrigir comportamentos existentes.
- **Bloqueios de critérios:** sem Q-1, não há checklist para declarar conformidade hexagonal/SOLID nem base para fixar nomes e caminhos de novos componentes. Sem Q-2, não há evidência suficiente para aprovar preservação.
- **Persistência:** não há migração prevista. `Users` e `Role` são entidades JPA e também integram tipos do Spring Security; a separação de modelos depende de Q-1 e deve respeitar ADR-04. Não alterar tabelas ou dados intencionalmente (RNF-02).
- **Inicialização:** manter o fluxo de `config.run` que salva os papéis `ADMIN` e `USER`; risco R-06.
- **Segurança:** `UsersResource` atualmente autentica e emite JWT, enquanto `ImpUserDetailsService` acessa `UsersRepository`. Preservar esses fluxos conforme Q-2 e evitar mover responsabilidades sem critério aprovado; riscos R-03 e R-07.
- **Q-3 e desempenho:** o contexto regulatório permanece desconhecido. RNF-04 também não tem baseline numérico; não declarar ausência de regressão de desempenho sem método e baseline definidos.

## Passo a passo

1. **Preparar a branch e o ambiente** — Antes de iniciar T-01, criar uma branch de trabalho, por exemplo, `feature/CORE-3-hexagonal`. Confirmar que os testes usarão uma instância MySQL isolada, sem dados que precisem ser preservados: `src/main/resources/application.properties` configura `spring.jpa.hibernate.ddl-auto=create`, que pode recriar o esquema. Não executar a aplicação contra um banco com dados importantes. **Verificar:** branch correta e banco de teste descartável disponível. Não há migração prevista.

2. **Executar T-01 — fechar decisões** — Obter e registrar as respostas aprovadas a Q-1 e Q-2 e a resposta de Q-3, conforme a tarefa. Atualizar `architecture.md` com os critérios, a referência comportamental e os nomes, responsabilidades e limites acordados para os componentes. **Verificar antes de seguir:** Q-1 e Q-2 estão respondidas e registradas; se alguma permanecer pendente, parar a refatoração. Registrar qualquer impacto de Q-3 ainda não resolvido.

3. **Executar T-02 — caracterizar o comportamento de referência** — Com os casos aprovados em Q-2, adicionar testes em `src/test/java/com/project/loginproject/LoginprojectApplicationTests.java` e, se necessário, em novos arquivos de teste definidos durante a tarefa. Cobrir os casos aplicáveis aos endpoints de `UsersResource` e às operações de `UsersService`, sem alterar o comportamento. Executar `./mvnw test` (Windows: `mvnw.cmd test`). **Verificar antes de seguir:** os testes de referência executam no ambiente isolado e falham quando uma diferença definida em Q-2 é introduzida; registrar resultados e condições necessárias, como disponibilidade do MySQL.

4. **Executar T-03 — introduzir os limites de entrada e casos de uso** — Criar os tipos e arquivos com os nomes aprovados em T-01; deslocar para eles a coordenação das operações hoje em `UsersService`, conforme os critérios de Q-1. Alterar `src/main/java/com/project/loginproject/services/UsersService.java` apenas no necessário para essa transição. **Verificar antes de seguir:** critérios aplicáveis de Q-1 atendidos nessa etapa e testes de T-02 passando com `./mvnw test`.

5. **Executar T-04 — encapsular persistência, segurança e composição** — Criar os adaptadores e portas de saída acordados em T-01; conectar os casos de uso às integrações existentes. Alterar, conforme necessário, `src/main/java/com/project/loginproject/repositories/UsersRepository.java`, `src/main/java/com/project/loginproject/repositories/RolesRepository.java`, `src/main/java/com/project/loginproject/security/ImpUserDetailsService.java` e `src/main/java/com/project/loginproject/config/config.java`. Preservar a inicialização dos papéis `ADMIN` e `USER` em `config.run`. **Verificar antes de seguir:** testes de T-02 e teste de inicialização passam; não houve mudança intencional de esquema ou dados persistidos.

6. **Executar T-05 — delegar operações de usuário a partir de `UsersResource`** — Alterar `src/main/java/com/project/loginproject/resources/UsersResource.java` para encaminhar as operações aos limites de entrada definidos em T-01. Preservar os contratos dos quatro endpoints e os DTOs em `src/main/java/com/project/loginproject/dto/AuthResponseDTO.java`, `src/main/java/com/project/loginproject/dto/LoginDto.java` e `src/main/java/com/project/loginproject/dto/SetAuthoritiesDTO.java`. Manter compatível o fluxo de autenticação e emissão JWT. **Verificar antes de seguir:** executar `./mvnw test` e confirmar que os testes de referência de T-02 passam.

7. **Executar T-06 — validar e atualizar a documentação** — Executar os checklists aprovados em Q-1 e comparar todos os casos de Q-2; atualizar `architecture.md` para refletir os componentes e fluxos implementados. Executar `./mvnw test`. **Verificar antes de concluir:** 0 critérios não atendidos nos checklists e 0 diferenças nos casos de referência. Qualquer falha impede a aprovação; não declarar conformidade sem as evidências correspondentes.

## O que fazer e onde

| T-nn | arquivo (caminho real) | símbolo (classe, método, endpoint) | mudança exata |
|---|---|---|---|
| T-01 | `architecture.md` | Limites arquiteturais propostos; fluxos principais; ADRs | Registrar as respostas aprovadas a Q-1 e Q-2: checklist e validação, referência comportamental e casos de comparação. Registrar os nomes, responsabilidades e caminhos dos componentes arquiteturais acordados. Registrar a resposta de Q-3 e seu impacto, ou manter explícito o que continuar pendente. |
| T-02 | `src/test/java/com/project/loginproject/LoginprojectApplicationTests.java` | `LoginprojectApplicationTests.contextLoads()` | Manter o teste de contexto existente e acrescentar os testes dos casos de Q-2 aprovados em T-01. Os casos devem verificar as respostas observáveis; não alterar a aplicação para fazê-los passar. |
| T-02 | Caminho de novos arquivos de teste **não definido** | Classes e métodos de teste | Se os casos de Q-2 exigirem testes separados, criar arquivos somente após definir seus nomes e caminhos em T-01. **Arquivo vizinho de modelo:** `src/test/java/com/project/loginproject/LoginprojectApplicationTests.java`. |
| T-03 | `src/main/java/com/project/loginproject/services/UsersService.java` | `findByEmail`, `findByPassword`, `nonNullFields`, `existsByEmail`, `save`, `SetAuthoritiesService`, `saveRole` | Transferir a coordenação das operações para os casos de uso aprovados em T-01, preservando a lógica e as dependências definidas pelos critérios de Q-1. Alterar ou remover métodos somente quando o novo ponto de chamada estiver definido e coberto pelos testes de T-02. |
| T-03 | Caminhos de portas de entrada e casos de uso **não definidos** | Tipos propostos em Q-1 | Criar os tipos e arquivos com nomes, assinaturas e pacotes aprovados e registrados em `architecture.md` na T-01. Não há arquivo vizinho de modelo confirmado para esses tipos novos; o pacote e o caminho dependem da decisão de Q-1. |
| T-04 | Caminhos de portas de saída e adaptadores de persistência **não definidos** | Contratos de persistência e implementações propostas | Criar os tipos aprovados em T-01 para encapsular o acesso aos repositórios e conectá-los aos casos de uso. Os nomes, assinaturas e caminhos dependem de Q-1; não há arquivo vizinho de modelo confirmado para esses tipos novos. |
| T-04 | `src/main/java/com/project/loginproject/repositories/UsersRepository.java` | `UsersRepository` | Manter a interface Spring Data JPA e suas assinaturas atuais, salvo mudança estritamente necessária e aprovada em T-01 para o adaptador. Não alterar consultas ou comportamento de persistência. |
| T-04 | `src/main/java/com/project/loginproject/repositories/RolesRepository.java` | `RolesRepository.findByName(String name)` | Manter a interface Spring Data JPA e a assinatura atual, salvo mudança estritamente necessária e aprovada em T-01 para o adaptador. |
| T-04 | `src/main/java/com/project/loginproject/config/config.java` | `config.run(String... args)` | Preservar a inicialização que salva os papéis `ADMIN` e `USER`. Se a composição aprovada em T-01 exigir mudança, encaminhar a inicialização pelo limite definido sem alterar esses papéis nem seu efeito. |
| T-05 | `src/main/java/com/project/loginproject/security/ImpUserDetailsService.java` | `loadUserByUsername(String login)` | Integrar o carregamento de usuário e autoridades ao limite de saída de segurança aprovado em T-01, preservando o resultado usado pelo Spring Security e o tratamento de usuário não encontrado conforme a referência de Q-2. |
| T-05 | Caminhos de portas de saída e adaptadores de segurança **não definidos** | Tipos propostos em Q-1 | Criar somente os tipos definidos em T-01 para o carregamento de usuário/autoridades. Nomes, assinaturas, pacotes e caminhos não constam do desenho aprovado; não há arquivo vizinho de modelo confirmado para esses tipos novos. |
| T-06 | `src/main/java/com/project/loginproject/resources/UsersResource.java` | `insert`; `login`; `RequestUsers`; `setAuthorities`; `POST /login/signup`; `POST /login/signin`; `GET /login/{email}`; `POST /login/authorities` | Encaminhar as operações aos componentes de entrada definidos em T-01. Manter os quatro mapeamentos, DTOs, respostas HTTP e o fluxo de autenticação e emissão JWT conforme a referência de Q-2. |
| T-06 | `src/main/java/com/project/loginproject/dto/AuthResponseDTO.java` | `AuthResponseDTO` | Preservar o DTO e o formato de resposta do endpoint `POST /login/signin`; não alterar o contrato sem aprovação explícita em Q-2. |
| T-06 | `src/main/java/com/project/loginproject/dto/LoginDto.java` | `LoginDto` | Preservar o DTO recebido por `POST /login/signin`; não alterar o contrato sem aprovação explícita em Q-2. |
| T-06 | `src/main/java/com/project/loginproject/dto/SetAuthoritiesDTO.java` | `SetAuthoritiesDTO` | Preservar o DTO recebido por `POST /login/authorities`; não alterar o contrato sem aprovação explícita em Q-2. |
| T-06 | Caminhos das portas de entrada **não definidos** | Tipos de entrada usados por `UsersResource` | Criar e conectar os tipos aprovados em T-01. Nomes, assinaturas, pacotes e caminhos dependem de Q-1; não há arquivo vizinho de modelo confirmado para esses tipos novos. |
| T-07 | `architecture.md` | Estrutura atual; limites arquiteturais; fluxos principais | Atualizar o documento para corresponder aos componentes, responsabilidades e fluxo efetivamente implementados. Registrar os resultados dos checklists de Q-1 e da comparação de Q-2, sem declarar conformidade se houver critério não atendido ou diferença de comportamento. |
| T-07 | `src/test/java/com/project/loginproject/LoginprojectApplicationTests.java` | Testes de referência adicionados em T-02 | Executar os testes de referência e registrar o resultado da comparação; corrigir a implementação, não enfraquecer os casos aprovados em Q-2. |
