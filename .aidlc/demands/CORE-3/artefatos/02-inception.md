# Inception · CORE-3

## Mapa de histórias

**Épico — Adequar a aplicação `loginproject` aos padrões esperados, preservando o comportamento existente.**

1. **Etapa: organizar a aplicação segundo o padrão hexagonal**
   - **HU-01:** Organização hexagonal da aplicação.
   - **Padrão de quebra:** por preocupação arquitetural, separada da conformidade com SOLID.
   - **Dependência:** Q-1; os critérios observáveis ainda não foram definidos.

2. **Etapa: alinhar a aplicação aos princípios SOLID**
   - **HU-02:** Conformidade com SOLID.
   - **Padrão de quebra:** por conjunto de princípios de qualidade, separado da organização hexagonal.
   - **Dependência:** Q-1; os critérios observáveis para cada princípio ainda não foram definidos.

3. **Etapa transversal: preservar o comportamento existente**
   - **HU-03:** Preservação da lógica, das regras de negócio e das funcionalidades.
   - **Padrão de quebra:** por regra de negócio, conforme RN-1.
   - **Dependência:** Q-2; faltam a referência do comportamento atual e a evidência de comparação. Esta etapa é uma restrição transversal, não uma entrega independente confirmada.

**Mínimo da primeira entrega:** não determinável com as entradas disponíveis. Q-1 impede validar fatias de conformidade, e Q-2 impede definir a validação da preservação. Portanto, nenhuma fatia pode ser marcada como mínima e testável sem esclarecimentos adicionais.

## Histórias de usuário

**HU-01:** Como integrante do time de TI, quero que a aplicação `loginproject` tenha organização hexagonal, para que esteja alinhada ao padrão adotado pelo time.  
**Origem:** conversa com o PO: a aplicação deve ser atualizada para o padrão hexagonal.

**HU-02:** Como integrante do time de TI, quero que a aplicação `loginproject` siga os princípios SOLID, para que esteja alinhada aos padrões adotados pelo time.  
**Origem:** conversa com o PO: os princípios SOLID não estão sendo seguidos e devem ser adotados.

## Critérios de aceite

Não é possível definir critérios de aceite testáveis com as informações disponíveis. A conformidade de HU-01 e HU-02 depende dos critérios observáveis ainda em aberto em Q-1; a preservação de comportamento depende da referência e da evidência ainda em aberto em Q-2 (RN-1). Sem essas definições, não há resultados de caminho feliz, erro ou limite que possam ser especificados sem inventar requisitos.

## Regras de negócio

- **RN-1:** A demanda não deve alterar a lógica, as regras de negócio nem as funcionalidades existentes, conforme informado pelo PO.

## Perguntas em aberto

- **Q-1 — PO e TL:** Quais critérios observáveis definem que a aplicação segue o padrão hexagonal e cada princípio SOLID, e como essa conformidade será validada?
- **Q-2 — PO e TL:** Qual referência do comportamento atual e qual evidência serão usadas para confirmar que lógica, regras de negócio e funcionalidades não foram alteradas?
- **Q-3 — PO:** A aplicação trata dados pessoais ou está sujeita a restrições regulatórias relevantes? Há regras de negócio existentes que precisam ser consideradas, sem alterá-las?
