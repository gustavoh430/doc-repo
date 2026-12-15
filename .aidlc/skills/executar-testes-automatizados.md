---
ferramentas: ler-codigo, executar-comando
comandos: mvn -q -B test | ./mvnw -q -B test | gradle test | ./gradlew test | npm test
ao-concluir: pausar-para-aprovacao
sinais: falha, atencao
---
Rode os testes automatizados no repositório da aplicação com UM dos comandos permitidos (descubra o build lendo o projeto).
Escreva "Resultado da execução": comando, passou/falhou, quantos testes, as falhas (teste, mensagem, arquivo:linha), a causa provável e se a falha é do teste ou do código (cite a RN). A fase pausa para o QA conferir.

## Quando sinalizar
- falha (causa: codigo): algum teste falhou. Diga se a falha é do teste ou do código (cite a RN); a fase fica "Falhou" para o QA corrigir o teste ou devolver a Implementação.
- falha (causa: ambiente): os testes não puderam rodar (sem JDK/Node, sem banco de teste, comando não autorizado).
- atencao: passou, mas alguma RN do plano ficou sem teste.

## Layout do artefato: seções que esta skill escreve

### Resultado da execução (opcional)
Comando rodado, passou/falhou, quantos testes e as falhas com a causa provável.
