# Discovery · CORE-5

## Problema

A equipe que depende da esteira de desenvolvimento é impactada (suposição); o PO não informou o volume de pessoas ou equipes afetadas. Segundo Gustavo, a arquitetura está “fora do padrao” hexagonal e, por isso, “logo seremos bloqueados na esteira de desenvolvimento”.

Isso importa porque o bloqueio pode impedir a continuidade do desenvolvimento. Se o problema não for resolvido, a esteira poderá bloquear as entregas; o impacto além disso não foi detalhado pelo PO.

## Contexto

- **Sistema:** aplicação ou repositório afetado não identificado pelo PO.
- **Sistemas e canais envolvidos:** a esteira de desenvolvimento, onde o ArchUnit realiza validações. O PO espera que não haja mais apontamentos do ArchUnit nessa esteira.
- **Dados:** não foram informados dados utilizados pela aplicação. A presença de dados pessoais não foi informada.
- **Restrições técnicas:** o padrão arquitetural esperado é o hexagonal; a esteira utiliza o ArchUnit para apontar desconformidades. As regras específicas e os módulos afetados não foram informados.
- **Restrições regulatórias:** não informadas.
- **Prazo:** não informado.
- **Dependências externas:** não informadas.

## Stakeholders

- Gustavo (PO): espera a correção da arquitetura para evitar apontamentos e bloqueios na esteira.
- Equipe de desenvolvimento: responsável pela adequação e pela entrega da aplicação em conformidade.
- Operação da esteira de desenvolvimento: executa as validações automatizadas que podem bloquear a entrega.

## Entrevista com o PO

- **Pergunta:** Qual problema queremos resolver e para quem?
  - **Resposta do PO:** “quero resolver do problema de arquitetura fora dos padroes do hexagonal”.
  - **Resultado:** A aplicação não segue o padrão hexagonal, mas os responsáveis e componentes afetados ainda não foram identificados — vinculado a **Q-1**, **Q-3** e **Q-4**.

- **Pergunta:** Como isso acontece hoje? Quais são as dores do processo atual?
  - **Resposta do PO:** “Estamos fora do padrao e, por isso, logo seremos bloqueados na esteira de desenvolvimento”.
  - **Resultado:** Apontamentos arquiteturais do ArchUnit podem impedir a evolução das entregas na esteira — vinculado a **Q-1** e **Q-2**.

- **Pergunta:** Qual resultado esperamos e como saberemos que deu certo (métrica)?
  - **Resposta do PO:** “Esperamos que nao haja mais apontamentos o archunit na esteira”.
  - **Resultado:** O sucesso esperado é a ausência de apontamentos do ArchUnit em uma execução da esteira.

- **Pergunta:** Quais regras de negócio, restrições regulatórias ou prazos existem?
  - **Resposta do PO:** Nenhuma regra adicional, restrição ou prazo foi informado pelo PO.
  - **Resultado:** Regras específicas, prazo e possíveis restrições regulatórias permanecem em aberto — vinculado a **Q-5** e **Q-7**.

## História de usuário

Como responsável pela aplicação, quero adequar a arquitetura aos padrões hexagonais, para que não haja apontamentos do ArchUnit e a esteira de desenvolvimento permaneça desbloqueada.

## Critérios de aceite

- **Dado** o código da aplicação associado à demanda CORE-5 submetido à esteira, **Quando** a validação ArchUnit é executada, **Então** não deve ser produzido nenhum apontamento relacionado à arquitetura.
- **Dado** uma execução da esteira com a arquitetura ajustada, **Quando** todas as validações da esteira são concluídas, **Então** a validação ArchUnit não pode bloquear a etapa de entrega.
- **Dado** o resultado da execução do ArchUnit, **Quando** houver um apontamento, **Então** o critério de aceite não foi atendido e a entrega continua pendente de correção.

## Regras de negócio

- **RN-1:** Não devem existir apontamentos do ArchUnit na esteira de desenvolvimento após a correção.
- **RN-2:** A arquitetura da aplicação deve seguir o padrão hexagonal.

## Fora de escopo

- Alterações em regras de negócio da aplicação não relacionadas à arquitetura.
- Inclusão ou alteração de novos sistemas, integrações ou fontes de dados não citadas pelo PO.
- Migração para tecnologias ou padrões arquiteturais diferentes do hexagonal.
- Configuração da esteira que não seja necessária à validação ou remediação do ArchUnit (suposição).
- Alterações em regras regulatórias ou definições de prazo não informadas pelo PO.

## Riscos e perguntas em aberto

- **Q-1 — Responder: PO ou responsável técnico:** Quais módulos, pacotes ou classes apresentam apontamentos do ArchUnit nesta versão? **Bloqueia:** identificação do escopo da correção arquitetural.
- **Q-2 — Responder: responsável técnico:** Quais regras ArchUnit específicas estão falhando na esteira? **Bloqueia:** definição dos critérios técnicos de conformidade.
- **Q-3 — Responder: PO:** Qual repositório, aplicação ou caminho corresponde à demanda CORE-5 · zxcxzc? **Bloqueia:** localização do código afetado.
- **Q-4 — Responder: PO e responsável técnico:** Qual é a definição mínima verificável de conformidade com a arquitetura hexagonal nesta aplicação? **Bloqueia:** definição precisa dos critérios de aceite.
- **Q-5 — Responder: PO:** Há prazo ou marco de entrega confirmado para a correção? **Bloqueia:** planejamento da implementação e prioridade da demanda.
- **Q-6 — Responder: responsável técnico:** A arquitetura possui exceções ou justificativas já aprovadas que devam ser mantidas? **Bloqueia:** distinção entre desvios a corrigir e exceções legítimas.
- **Q-7 — Responder: PO ou jurídico:** Existem dados pessoais ou restrições regulatórias relevantes na aplicação que possam afetar o remanejamento arquitetural? **Bloqueia:** validação de restrições regulatórias e de dados.
- **Corrige falha de execução:** esta entrega retoma o ciclo documental de Discovery e registra a entrevista e as lacunas em aberto, independentemente da falha anterior de execução relacionada à instalação ou autenticação da Copilot CLI.
