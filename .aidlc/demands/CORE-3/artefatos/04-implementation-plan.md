# Implementation Plan · CORE-3

## Tarefas

### T-01 — Resolver os critérios e a referência de validação
- **Objetivo:** obter e registrar as respostas aprovadas de PO e TL para Q-1 e Q-2. Registrar também a resposta de Q-3 ou seu status pendente e impacto.
- **Atende (HU/CA):** HU-01, HU-02, HU-03; CA-01.1, CA-01.2, CA-02.1, CA-02.2, CA-03.1, CA-03.2; RN-1.
- **ADR:** ADR-01, ADR-02, ADR-03.
- **Arquivos:** nenhum arquivo da aplicação; registrar as respostas nos artefatos do ciclo.
- **Pronto quando:** Q-1 especificar critérios observáveis e método de validação; Q-2 especificar referência e casos de comparação. A resposta de Q-3 ou seu impacto pendente também deve estar registrada.
- **Depende de:** nenhuma.
- **Estimativa:** P.
- **Bloqueio:** T-03 depende de Q-2. A decomposição da adequação arquitetural depende de Q-1; a aprovação da preservação depende de Q-2.

### T-02 — Registrar a arquitetura atual e os limites propostos
- **Objetivo:** criar `architecture.md` na raiz, distinguindo a estrutura confirmada das propostas hexagonais e registrando que a conformidade e a preservação ainda dependem de Q-1 e Q-2.
- **Atende (HU/CA):** HU-01, HU-02, HU-03; CA-01.1, CA-02.1, CA-03.1; RN-1.
- **ADR:** ADR-01, ADR-02, ADR-03.
- **Arquivos:** criar `architecture.md`. Referenciar, sem alterá-los, `src/main/java/com/project/loginproject/resources/UsersResource.java`, `src/main/java/com/project/loginproject/services/UsersService.java`, `src/main/java/com/project/loginproject/repositories/UsersRepository.java`, `src/main/java/com/project/loginproject/repositories/RolesRepository.java`, `src/main/java/com/project/loginproject/entities/Users.java`, `src/main/java/com/project/loginproject/entities/Role.java` e `src/main/java/com/project/loginproject/security/WebSecurityConfig.java`.
- **Pronto quando:** o documento separar fatos de propostas, indicar Q-1 e Q-2 como pendências e não expuser credenciais nem declarar conformidade ou equivalência comportamental.
- **Depende de:** nenhuma.
- **Estimativa:** P.

### T-03 — Automatizar os casos de caracterização aprovados
- **Objetivo:** implementar em testes os casos definidos em Q-2 para os endpoints `POST /login/signup`, `POST /login/signin`, `GET /login/{email}` e `POST /login/authorities`, incluindo os resultados e erros especificados na referência. Não corrigir os comportamentos observados.
- **Atende (HU/CA):** HU-03; CA-03.1, CA-03.2; RN-1. Os testes também fornecem evidência comportamental para CA-01.1 e CA-02.1.
- **ADR:** ADR-02.
- **Arquivos:** alterar `src/test/java/com/project/loginproject/LoginprojectApplicationTests.java`. A divisão em outros arquivos de teste fica condicionada ao número e à organização dos casos aprovados em Q-2.
- **Pronto quando:** os casos aprovados em Q-2 estiverem automatizados e a execução identificar uma diferença como reprovação de preservação, conforme CA-03.2.
- **Depende de:** T-01.
- **Estimativa:** M.

### T-04 — Detalhar as tarefas de adequação arquitetural após Q-1
- **Objetivo:** decompor a adequação hexagonal e SOLID em tarefas executáveis de até 1 dia, com limites, arquivos e testes definidos segundo os critérios aprovados em Q-1. Não iniciar a refatoração sem essa decomposição e sem a referência de comportamento de Q-2.
- **Atende (HU/CA):** HU-01, HU-02, HU-03; CA-01.1, CA-01.2, CA-02.1, CA-02.2, CA-03.1, CA-03.2; RN-1.
- **ADR:** ADR-01, ADR-02, ADR-03.
- **Arquivos:** nenhum arquivo da aplicação nesta tarefa; registrar a decomposição nos artefatos do ciclo. Os arquivos de implementação dependem dos limites aprovados em Q-1 e, portanto, não podem ser especificados com as entradas atuais.
- **Pronto quando:** houver tarefas de implementação separadas por propósito, com caminhos de arquivos confirmados, critérios verificáveis, testes e dependências; a adequação não estiver representada por uma única tarefa maior que 1 dia.
- **Depende de:** T-01; T-03 para planejar mudanças sujeitas à validação de comportamento.
- **Estimativa:** M.

## Sequência e paralelismo

- **Onda 1:** T-01 e T-02 podem ocorrer em paralelo. T-01 é bloqueador das etapas de implementação e caracterização; T-02 é documentação e não declara conformidade.
- **Onda 2:** após T-01, executar T-03 para estabelecer a referência automatizada antes da refatoração.
- **Onda 3:** após T-03, executar T-04. Antes de começar, dividir T-04 em tarefas executáveis, conforme os limites e nomes aprovados em Q-1.
- **Onda 4:** executar T-05 depois de T-03 e T-04.
- **Sem paralelismo seguro entre T-03 e T-04:** os testes de caracterização precisam anteceder alterações que possam afetar o comportamento.

## Pontos de atenção

- **Q-1/Q-2:** bloqueiam a aprovação da conformidade e da preservação; não presumir critérios nem baseline. R-01 e R-02.
- **Compatibilidade HTTP:** preservar os quatro endpoints observados em `UsersResource`; o README documenta contratos, mas Q-2 deve confirmar a referência. RNF-02; ADR-02.
- **Segurança:** `WebSecurityConfig` declara regras para `/login/signup`, `/login/signin`, `/login/authorities` e `/login/{email}`. Não alterar essas regras como parte incidental da refatoração; R-05.
- **Persistência:** não alterar mapeamentos, associações ou `spring.jpa.hibernate.ddl-auto=create` durante a adequação sem decisão explícita. Não há migração proposta; R-06; RNF-04.
- **Dados e configuração:** Q-3 segue em aberto. Evitar reproduzir credenciais de `src/main/resources/application.properties` em documentação ou novos locais; R-04 e R-07.
- **Testes:** `LoginprojectApplicationTests` usa `@SpringBootTest`; `application.properties` configura MySQL local. A estratégia de execução isolada ou dependência de banco para os testes novos deve ser decidida na implementação, sem alterar configuração de produção como efeito colateral.

## Passo a passo

1. **Preparar a execução — T-01.** Crie uma branch de trabalho a partir da branch-base definida pelo time (suposição). Antes de executar testes, confirme que a configuração de banco aponta para uma instância isolada e descartável: `src/main/resources/application.properties` usa MySQL local e `spring.jpa.hibernate.ddl-auto=create`, portanto não rode testes contra uma base com dados que precisem ser preservados. Não altere a configuração de produção para contornar isso. Verifique a versão Java exigida pelo `pom.xml` (Java 17) e a disponibilidade do Maven Wrapper (`mvnw` ou `mvnw.cmd`).

2. **Resolver os bloqueios — T-01.** Obtenha e registre as respostas aprovadas para Q-1 e Q-2 antes de começar a caracterização ou a refatoração. Registre também a resposta de Q-3 ou o impacto de mantê-la pendente. **Verifique antes de seguir:** Q-1 define critérios observáveis e validação; Q-2 define a referência e os casos de comparação. Se faltarem, pare: T-03 e T-04 estão bloqueadas.

3. **Registrar a arquitetura — T-02.** Em paralelo à resolução de T-01, crie `architecture.md` na raiz com os fatos confirmados e os limites propostos, distinguindo claramente os dois. Não declare conformidade nem equivalência comportamental. **Verifique antes de seguir:** o documento não inclui credenciais e identifica Q-1 e Q-2 como dependências para as avaliações.

4. **Executar a caracterização — T-03.** Com Q-2 respondida, implemente os casos aprovados nos testes em `src/test/java/com/project/loginproject/`, incluindo `LoginprojectApplicationTests.java` quando aplicável. Preserve os comportamentos observados; não os corrija. Execute `./mvnw test` (Windows: `mvnw.cmd test`) usando a configuração isolada confirmada no passo 1. **Verifique antes de seguir:** todos os casos da referência passam e há evidência de que uma diferença reprova a preservação, conforme CA-03.2. Resolva falhas de configuração do ambiente sem alterar comportamento ou esquema como efeito colateral.

5. **Decompor e executar a adequação — T-04.** Só após T-01 e T-03, decomponha T-04 em tarefas menores, com arquivos e limites definidos conforme os critérios aprovados em Q-1; não inicie a refatoração enquanto essa decomposição não estiver registrada. Em seguida, reorganize os componentes necessários, mantendo os contratos HTTP, as regras de segurança e os mapeamentos persistentes conforme RN-1 e a referência de Q-2. **Verifique antes de seguir:** os testes de caracterização continuam passando após cada alteração relevante e não houve mudança intencional de endpoints, esquema, associações ou configuração de persistência.

6. **Validar e registrar resultados — T-05.** Execute `./mvnw clean verify` (Windows: `mvnw.cmd clean verify`) no ambiente seguro preparado no passo 1 e aplique os métodos de validação aprovados em Q-1. Registre no PR ou artefato do ciclo o resultado de cada critério arquitetural/SOLID e de cada caso comportamental. **Conclusão verificável:** 0 critérios não atendidos e 0 diferenças em relação à referência; qualquer falha reprova a validação, conforme CA-01.2, CA-02.2 e CA-03.2.

## O que fazer e onde

| T-nn | arquivo (caminho real) | símbolo (classe, método, endpoint) | mudança exata |
|---|---|---|---|
| T-01 | Nenhum arquivo da aplicação. | Q-1, Q-2 e Q-3 | Registrar as respostas aprovadas nos artefatos do ciclo. O caminho desses artefatos não foi informado. |
| T-02 | `architecture.md` (novo, na raiz; usar `README.md` como referência documental) | Arquivo de arquitetura | Criar o documento distinguindo a estrutura atual confirmada dos limites propostos. Registrar Q-1 e Q-2 como pendências, sem declarar conformidade ou equivalência comportamental. Não incluir credenciais. |
| T-03 | `src/test/java/com/project/loginproject/LoginprojectApplicationTests.java` | `LoginprojectApplicationTests` | Acrescentar testes automatizados para os casos e resultados definidos em Q-2 nos endpoints `POST /login/signup`, `POST /login/signin`, `GET /login/{email}` e `POST /login/authorities`. Não alterar `contextLoads()` nem criar assinaturas de teste antes de conhecer os casos aprovados. |
| T-04 | Arquivos de implementação ainda indeterminados. | Limites hexagonais e critérios SOLID | Q-1 ainda precisa definir os critérios e limites. Após a resposta, especificar arquivos, símbolos e mudanças por tarefa antes de iniciar a refatoração; não presumir novos pacotes ou assinaturas. |
| T-05 | Nenhum arquivo da aplicação definido. | Validação final | Executar os testes e os métodos de validação aprovados em Q-1; registrar resultados no PR ou artefato do ciclo. O caminho do artefato não foi informado. |
