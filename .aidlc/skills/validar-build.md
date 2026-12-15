---
ferramentas: ler-codigo, executar-comando
comandos: mvn -q -B test | ./mvnw -q -B test | gradle test | ./gradlew test | npm test
ao-concluir: pausar-para-aprovacao
sinais: falha, atencao
falha-volta-para: implementacao
---
Rode o build e os testes do projeto no repositório da aplicação, que já tem as mudanças aplicadas pelas skills anteriores.
Como trabalhar:
- Descubra o build lendo o projeto (pom.xml → Maven; build.gradle → Gradle; package.json → npm) e rode UM dos comandos permitidos com executar_comando.
- Se falhar, leia a saída e os arquivos citados e explique a causa provável. Não reescreva o código aqui: quem decide refazer é quem aprova a pausa.
Escreva "Resultado do build e testes": o comando rodado, passou/falhou, quantos testes, as falhas (teste, mensagem, arquivo:linha) e a causa provável de cada uma. Se nenhum comando pôde rodar, diga por quê.

## Quando sinalizar
- falha (causa: codigo): o comando terminou com código diferente de 0 por erro no código ou nos testes da mudança (compilação, teste quebrado, dependência que a mudança declarou errado). Cite o arquivo e a linha.
- falha (causa: ambiente): nenhum comando pôde rodar ou o problema está fora do código (sem JDK/Node/Maven, sem acesso ao repositório de dependências, sem rede, comando não autorizado, tempo esgotado).
- atencao: passou, mas com testes ignorados (@Disabled/skip), avisos de depreciação novos ou falha intermitente que passou na segunda vez.

## Layout do artefato: seções que esta skill escreve

### Resultado do build e testes (opcional)
Comando rodado, passou/falhou, quantos testes e as falhas com a causa provável.
