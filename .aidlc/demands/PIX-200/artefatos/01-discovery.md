# Discovery · PIX-200

## Contexto
Atualmente, o limite noturno de PIX é fixo e não configurável, o que gera insatisfação entre os clientes que desejam maior flexibilidade em suas transações noturnas. A falta de personalização do limite pode levar a frustrações, especialmente para usuários que realizam transações frequentes durante a noite.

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

## Fora de Escopo
- Alterações no limite diurno de PIX.
- Funcionalidades de segurança adicionais para transações.

## Riscos
- Possibilidade de fraudes com limites noturnos elevados.
- Insatisfação de clientes que não compreendem a nova funcionalidade.

## Perguntas em Aberto
1. Qual é o valor padrão atual do limite noturno de PIX?
2. Em qual faixa de horário o limite noturno se aplica (início e fim)?
3. Existem restrições adicionais que devemos considerar para a configuração do limite?