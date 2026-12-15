# Discovery · CORE-3

## Problema

O time de TI é impactado porque a aplicação `loginproject` usa MVC, o que, segundo o PO, “foge dos padrões adotados”. O PO relata que não há portas e adaptadores separando o núcleo das regras de negócio, falta separação de responsabilidades e interfaces entre classes, e os pacotes não estão organizados em estrutura hexagonal; também afirma que os princípios SOLID não estão sendo seguidos.

Isso importa porque a aplicação não está alinhada aos padrões esperados pelo time. Se o problema não for resolvido, essa falta de alinhamento permanecerá; o PO não detalhou outros custos ou impactos concretos. O volume de pessoas impactadas não foi informado.

## Contexto

- Sistema: aplicação `loginproject`, atualmente descrita pelo PO como baseada em MVC.
- Dados pessoais: não informado se a aplicação trata dados pessoais.
- Restrições regulatórias: não informadas.
- Restrição técnica: adequar a aplicação aos padrões hexagonal e SOLID, sem alterar lógica, regras de negócio ou funcionalidades.
- Prazo: o PO informou que “não há prazos”.
- Não há artefatos aprovados nem acesso ao código nesta fase.

## Stakeholders

- **Time de TI:** grupo impactado pela adequação da aplicação aos padrões esperados.

## Entrevista com o PO

- **Pergunta:** Qual problema queremos resolver e para quem?  
  **Resposta do PO (Gustavo):** “A aplicacao loginproject está numa arquitetura mvc” e isso “foge dos padroes adotados”; é preciso atualizá-la para o padrão hexagonal e para seguir o SOLID.  
  **O que muda no entendimento:** O objetivo é adequar a aplicação aos padrões hexagonal e SOLID. **Em aberto:** critérios observáveis para definir e validar essa conformidade (Q-1).

- **Pergunta:** Como isso acontece hoje? Quais são as dores do processo atual?  
  **Resposta do PO (Gustavo):** “Nao há portas e adaptadores”, falta separação de responsabilidades e interfaces entre classes, os pacotes não seguem uma estrutura hexagonal e “os padroes de solid nao estao sendo seguidos”.  
  **O que muda no entendimento:** Essas são as lacunas atuais relatadas pelo PO. **Em aberto:** critérios para avaliar a estrutura e a conformidade pretendida (Q-1).

- **Pergunta:** Qual resultado esperamos e como saberemos que deu certo (métricas)?  
  **Resposta do PO (Gustavo):** “Esperamos que o pacote esteja seguindo as regras do hexagonal e do SOLID.”  
  **O que muda no entendimento:** O resultado esperado é a conformidade com esses padrões; não foram definidos indicadores ou método de validação (Q-1).

- **Pergunta:** Quais regras de negócio, restrições regulatórias ou prazos existem?  
  **Resposta do PO (Gustavo):** “Nao ha prazos.”  
  **O que muda no entendimento:** Não há prazo informado. Regras de negócio aplicáveis e restrições regulatórias não foram esclarecidas (Q-3).

- **Pergunta:** O que está fora do escopo desta demanda?  
  **Resposta do PO (Gustavo):** “Alteracao de lógica, regras de negócio e funcionalidades.”  
  **O que muda no entendimento:** A adequação não deve alterar esses elementos. **Em aberto:** como verificar a preservação do comportamento existente (Q-2).

- **Pergunta:** Quem são os usuários e stakeholders impactados?  
  **Resposta do PO (Gustavo):** “Time de TI.”  
  **O que muda no entendimento:** O grupo impactado informado é o time de TI.

- **Pergunta:** Há dependências, riscos ou dúvidas já conhecidos?  
  **Resposta do PO (Gustavo):** “Nao.”  
  **O que muda no entendimento:** O PO não identificou dependências, riscos ou dúvidas conhecidos; as questões de definição e validação acima continuam em aberto (Q-1 a Q-3).

## História de usuário

Como integrante do time de TI, quero que a aplicação `loginproject` siga os padrões hexagonal e SOLID, para que esteja alinhada aos padrões adotados pelo time.

## Critérios de aceite

- **Dado** o estado atual da aplicação `loginproject`, **quando** a demanda for concluída, **então** a organização da aplicação deverá seguir o padrão hexagonal e separar o núcleo das regras de negócio por meio de portas e adaptadores, conforme solicitado pelo PO. A forma de verificar essa conformidade depende da resposta a Q-1.
- **Dado** o estado atual da aplicação `loginproject`, **quando** a demanda for concluída, **então** a aplicação deverá seguir os princípios SOLID, conforme solicitado pelo PO. A forma de verificar todos os princípios depende da resposta a Q-1.
- **Dado** o comportamento existente da aplicação, **quando** a adequação for realizada, **então** não deverão ser alteradas a lógica, as regras de negócio nem as funcionalidades (RN-1). A evidência de preservação depende da resposta a Q-2.

## Regras de negócio

- **RN-1:** A demanda não deve alterar a lógica, as regras de negócio nem as funcionalidades existentes, conforme informado pelo PO.

## Fora de escopo

- Alteração de lógica.
- Alteração de regras de negócio.
- Alteração de funcionalidades.

## Riscos e perguntas em aberto

- **Q-1 — PO e TL:** Quais critérios observáveis definem que a aplicação segue o padrão hexagonal e cada princípio SOLID, e como essa conformidade será validada? Bloqueia a definição de critérios verificáveis para a adequação.
- **Q-2 — PO e TL:** Qual referência do comportamento atual e qual evidência serão usadas para confirmar que lógica, regras de negócio e funcionalidades não foram alteradas? Bloqueia a validação da restrição de escopo.
- **Q-3 — PO:** A aplicação trata dados pessoais ou está sujeita a restrições regulatórias relevantes? Há regras de negócio existentes que precisam ser consideradas, sem alterá-las? Bloqueia a confirmação do contexto de dados e restrições aplicáveis.

## Context

- **Sistema:** aplicação `loginproject`, descrita pelo PO como atualmente baseada em MVC e a ser adequada aos padrões hexagonal e SOLID.
- **Canais envolvidos:** não informados.
- **Dados:** não foi informado se a aplicação trata dados pessoais; a presença de dados pessoais não está confirmada.
- **Restrições técnicas:** a adequação não deve alterar a lógica, as regras de negócio nem as funcionalidades existentes, conforme informado pelo PO.
- **Restrições regulatórias:** não informadas.
- **Prazo:** o PO informou que “não há prazos”.
- **Dependências externas:** o PO informou que não há dependências ou riscos conhecidos.
