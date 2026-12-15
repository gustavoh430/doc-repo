---
ferramentas: ler-codigo, executar-comando
comandos: mvn -q -B test | ./mvnw -q -B test | gradle test | ./gradlew test | npm test
sinais: falha, atencao
falha-volta-para: implementacao
---
Rode os testes do projeto no repositório da aplicação, que já tem as mudanças aplicadas pelas skills anteriores.
Descubra o build lendo o projeto (pom.xml → Maven; build.gradle → Gradle; package.json → npm) e rode UM dos comandos permitidos com executar_comando.
Escreva "Resultado dos testes": comando rodado, passou/falhou, quantos testes, as falhas (teste, mensagem, arquivo:linha) e a causa provável de cada uma. Não reescreva o código aqui.

## Quando sinalizar
- falha (causa: codigo): o comando terminou com código diferente de 0 por erro no código ou nos testes da mudança (compilação, teste quebrado, dependência que a mudança declarou errado). Cite o arquivo e a linha.
- falha (causa: ambiente): nenhum comando pôde rodar ou o problema está fora do código (sem JDK/Node/Maven, sem acesso ao repositório de dependências, sem rede, comando não autorizado, tempo esgotado).
- atencao: passou, mas com testes ignorados ou sem nenhum teste dos CA desta demanda.

## Layout do artefato: seções que esta skill escreve

### Resultado dos testes (opcional)
Comando de testes rodado, passou/falhou, quantos testes e as falhas com a causa provável.
