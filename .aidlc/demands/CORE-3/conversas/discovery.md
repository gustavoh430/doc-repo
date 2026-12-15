# Conversa de Discovery · CORE-3

Status: em andamento

**Agente:** Qual problema queremos resolver e para quem?

**PO (Gustavo):** A aplicacao loginproject está numa arquitetura mvc. No entanto, isso foge dos padroes adotados. Por isso, precisamos atualiza-la para o padrao hexagonal. além disso, precisamos adapt[a-la para seguir o SOLID, com todas as caracteristas desse padrao.

**Agente:** Como isso acontece hoje? Quais são as dores do processo atual?

**PO (Gustavo):** Hoje o padrao é mvc. Nao há portas e adaptadores que separam o nucleo da regra de negocio. Além disso, nao há separacao de responsabilidades, nao há interfaces (adaptadores) entre as classes, os pacotes nao estao organizados numa estrutura hexagonal. Por fim, os padroes de solid nao estao sendo seguidos tambem

**Agente:** Qual resultado esperamos e como saberemos que deu certo (métricas)?

**PO (Gustavo):** Esperamos que o pacote esteja seguindo as regras do hexagonal e do SOLID

**Agente:** Quais regras de negócio, restrições regulatórias ou prazos existem?

**PO (Gustavo):** Nao ha prazos

**Agente:** O que está fora do escopo desta demanda?

**PO (Gustavo):** Alteracao de lógica, regras de negócio e funcionalidades

**Agente:** Quem são os usuários e stakeholders impactados?

**PO (Gustavo):** Time de TI

**Agente:** Há dependências, riscos ou dúvidas já conhecidos?

**PO (Gustavo):** Nao
