# Inception · PIX-200

## História de Usuário
Como **cliente do aplicativo**, quero **configurar meu limite noturno de PIX**, para **ter maior controle sobre minhas transações e evitar bloqueios inesperados**.

## Critérios de Aceite
- **Dado** que o cliente acessa a configuração de limite noturno,
- **Quando** ele altera o valor do limite,
- **Então** o novo limite deve ser salvo e aplicado imediatamente no horário noturno.

## Regras de Negócio
1. O limite noturno deve ser configurável entre R$ 0 e R$ 10.000.
2. O horário noturno deve ser definido como das 20h às 6h.
3. O cliente deve ser capaz de alterar o limite sem a necessidade de suporte.

## Riscos
- Possibilidade de fraudes com limites noturnos elevados.
- Insatisfação de clientes que não compreendem a nova funcionalidade.

## Perguntas em Aberto
1. Qual é o valor padrão atual do limite noturno de PIX?
2. Em qual faixa de horário o limite noturno se aplica (início e fim)?
3. Existem restrições adicionais que devemos considerar para a configuração do limite?

## Priorização do Backlog
1. **História de Usuário**: Configuração do limite noturno de PIX (Alta prioridade - alto valor e risco moderado).
2. **Critérios de Aceite**: Implementação dos critérios de aceite (Alta prioridade - essencial para a funcionalidade).
3. **Regras de Negócio**: Definição clara das regras (Média prioridade - importante para a conformidade).
4. **Riscos**: Avaliação e mitigação dos riscos identificados (Alta prioridade - essencial para a segurança do cliente).
5. **Perguntas em Aberto**: Resolução das perguntas para clareza no desenvolvimento (Média prioridade - necessário para o entendimento completo).