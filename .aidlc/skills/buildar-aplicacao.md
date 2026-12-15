---
ferramentas: ler-codigo, executar-comando
comandos: mvn -q -B -DskipTests package | ./mvnw -q -B -DskipTests package | gradle build -x test | ./gradlew build -x test | npm run build
sinais: falha, atencao
falha-volta-para: implementacao
---
Gere o pacote da aplicação no repositório da máquina, sem rodar os testes de novo.
Descubra o build lendo o projeto e rode UM dos comandos permitidos com executar_comando.
Escreva "Resultado do build": comando rodado, passou/falhou, o artefato gerado (caminho do .jar, da pasta dist…) e os erros com a causa provável.

## Quando sinalizar
- falha (causa: codigo): o comando terminou com código diferente de 0 por erro no código ou nos testes da mudança (compilação, teste quebrado, dependência que a mudança declarou errado). Cite o arquivo e a linha.
- falha (causa: ambiente): nenhum comando pôde rodar ou o problema está fora do código (sem JDK/Node/Maven, sem acesso ao repositório de dependências, sem rede, comando não autorizado, tempo esgotado).
- atencao: o pacote saiu, mas com avisos novos de compilação ou de dependências.

## Layout do artefato: seções que esta skill escreve

### Resultado do build (opcional)
Comando de build rodado, passou/falhou, artefato gerado e erros com a causa provável.
