---
ferramentas: ler-codigo, executar-comando
comandos: mvn -q -B -DskipTests package | ./mvnw -q -B -DskipTests package | gradle build -x test | ./gradlew build -x test | npm run build
---
Gere o pacote da aplicação no repositório da máquina, sem rodar os testes de novo.
Descubra o build lendo o projeto e rode UM dos comandos permitidos com executar_comando.
Escreva "Resultado do build": comando rodado, passou/falhou, o artefato gerado (caminho do .jar, da pasta dist…) e os erros com a causa provável.

## Layout do artefato: seções que esta skill escreve

### Resultado do build (opcional)
Comando de build rodado, passou/falhou, artefato gerado e erros com a causa provável.
