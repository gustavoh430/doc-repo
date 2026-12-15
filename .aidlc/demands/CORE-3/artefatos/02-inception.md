# Inception · CORE-3

## Mapa de histórias

**Épico — Adequar a aplicação `loginproject` sem alterar o comportamento existente**

1. **Etapa: preservar o comportamento**  
   - **HU-03 — Fatia mínima da primeira entrega (condicionada à resposta de Q-2):** verificar a preservação do comportamento existente conforme a referência e os casos de verificação que forem definidos.  
   - **Padrão de quebra:** por regra de negócio, isolando a restrição RN-1. A fatia não é verificável até que Q-2 seja respondida.

2. **Etapa: adequar a arquitetura**  
   - **HU-01:** avaliar a conformidade da organização da aplicação com a arquitetura hexagonal, segundo critérios observáveis a serem definidos.  
   - **Padrão de quebra:** por preocupação arquitetural. Os critérios e a forma de validação dependem de Q-1.

3. **Etapa: avaliar os princípios SOLID**  
   - **HU-02:** avaliar a conformidade com cada princípio SOLID, segundo critérios observáveis a serem definidos.  
   - **Padrão de quebra:** por conjunto de princípios. Os critérios e a forma de validação dependem de Q-1.

A ordem indica uma sequência de validação, não uma estimativa de esforço. Como não há acesso ao código nem critérios definidos para Q-1 e Q-2, não é possível confirmar que cada fatia cabe em poucos dias ou é testável de forma independente.

## Histórias de usuário

**HU-01:** Como integrante do time de TI, quero que a organização da aplicação `loginproject` siga a arquitetura hexagonal, para que esteja alinhada ao padrão adotado pelo time.  
**Origem:** conversa com o PO: “é preciso atualizá-la para o padrão hexagonal”.

**HU-02:** Como integrante do time de TI, quero que a aplicação `loginproject` siga os princípios SOLID, para que esteja alinhada aos padrões adotados pelo time.  
**Origem:** conversa com o PO: “é preciso [...] seguir o SOLID”.

**HU-03:** Como integrante do time de TI, quero que a adequação da aplicação preserve o comportamento existente, para que a lógica, as regras de negócio e as funcionalidades não sejam alteradas.  
**Origem:** RN-1; conversa com o PO: “Alteracao de lógica, regras de negócio e funcionalidades” está fora do escopo.

## Critérios de aceite

**HU-01 — Arquitetura hexagonal**

- **CA-01.1 — Caminho feliz e limite:** **Dado** um checklist observável de arquitetura hexagonal aprovado conforme Q-1 e uma referência de comportamento definida conforme Q-2, **quando** a aplicação `loginproject` for avaliada, **então** deve haver **0** critérios arquiteturais não atendidos e **0** diferenças de comportamento em relação à referência. **RN verificadas:** RN-1. A execução depende das respostas a Q-1 e Q-2.
- **CA-01.2 — Erro e primeiro valor fora do limite:** **Dado** os mesmos checklist e referência, **quando** a avaliação identificar **1** critério arquitetural não atendido ou **1** diferença de comportamento, **então** a conformidade não deve ser aprovada. **RN verificadas:** RN-1. A execução depende das respostas a Q-1 e Q-2.

**HU-02 — Princípios SOLID**

- **CA-02.1 — Caminho feliz e limite:** **Dado** um checklist observável para cada princípio SOLID aprovado conforme Q-1 e uma referência de comportamento definida conforme Q-2, **quando** a aplicação `loginproject` for avaliada, **então** deve haver **0** critérios SOLID não atendidos e **0** diferenças de comportamento em relação à referência. **RN verificadas:** RN-1. A execução depende das respostas a Q-1 e Q-2.
- **CA-02.2 — Erro e primeiro valor fora do limite:** **Dado** os mesmos checklist e referência, **quando** a avaliação identificar **1** critério SOLID não atendido ou **1** diferença de comportamento, **então** a conformidade não deve ser aprovada. **RN verificadas:** RN-1. A execução depende das respostas a Q-1 e Q-2.

**HU-03 — Preservação do comportamento**

- **CA-03.1 — Caminho feliz e limite:** **Dado** uma referência aprovada e casos de verificação definidos conforme Q-2, **quando** a aplicação adequada for comparada com a referência nesses casos, **então** devem ser encontradas **0** diferenças de comportamento. **RN verificadas:** RN-1. A execução depende da resposta a Q-2.
- **CA-03.2 — Erro e primeiro valor fora do limite:** **Dado** a mesma referência e os mesmos casos de verificação, **quando** a comparação encontrar **1** diferença de comportamento, **então** a preservação não deve ser aprovada. **RN verificadas:** RN-1. A execução depende da resposta a Q-2.

## Regras de negócio

- **RN-1:** A demanda não deve alterar a lógica, as regras de negócio nem as funcionalidades existentes, conforme informado pelo PO.

## Perguntas em aberto

- **Q-1 — PO e TL:** Quais critérios observáveis definem que a aplicação segue o padrão hexagonal e cada princípio SOLID, e como essa conformidade será validada? Bloqueia a definição de critérios verificáveis para a adequação.
- **Q-2 — PO e TL:** Qual referência do comportamento atual e qual evidência serão usadas para confirmar que lógica, regras de negócio e funcionalidades não foram alteradas? Bloqueia a validação da restrição de escopo.
- **Q-3 — PO:** A aplicação trata dados pessoais ou está sujeita a restrições regulatórias relevantes? Há regras de negócio existentes que precisam ser consideradas, sem alterá-las? Bloqueia a confirmação do contexto de dados e restrições aplicáveis.
