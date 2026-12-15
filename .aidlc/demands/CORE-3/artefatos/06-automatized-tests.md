# Automatized tests · CORE-3

## Regras de negócio cobertas

- **RN-1:** a demanda não deve alterar a lógica, as regras de negócio nem as funcionalidades existentes. **Não há implementação dessa restrição como verificação no código lido.** `UsersResource.insert`, `UsersResource.login`, `UsersResource.RequestUsers` e `UsersResource.setAuthorities`, em `src/main/java/com/project/loginproject/resources/UsersResource.java`, implementam operações existentes; `UsersUseCase.save` e `UsersUseCase.SetAuthoritiesService`, em `src/main/java/com/project/loginproject/application/usecase/UsersUseCase.java`, também implementam operações, mas nenhum desses métodos compara o comportamento com uma referência aprovada. Q-2 segue pendente; RN-1 não pode ser comprovada por testes nesta fase.

- **CA-01.1 e CA-01.2 — HU-01; RN-1:** os valores exatos são **0** critérios arquiteturais não atendidos e **0** diferenças para aprovação; **1** critério não atendido ou **1** diferença impede aprovação. **Não há checklist nem avaliador arquitetural no código lido.** Q-1 e Q-2 seguem pendentes; não há arquivo ou método de produção que implemente esses critérios. Não é possível provar os CA nesta fase.

- **CA-02.1 e CA-02.2 — HU-02; RN-1:** os valores exatos são **0** critérios SOLID não atendidos e **0** diferenças para aprovação; **1** critério não atendido ou **1** diferença impede aprovação. **Não há checklists nem avaliador SOLID no código lido.** Q-1 e Q-2 seguem pendentes; não há arquivo ou método de produção que implemente esses critérios. Não é possível provar os CA nesta fase.

- **CA-03.1 e CA-03.2 — HU-03; RN-1:** os valores exatos são **0** diferenças para aprovação e **1** diferença para impedir aprovação. `UsersResource.insert`, `UsersResource.login`, `UsersResource.RequestUsers` e `UsersResource.setAuthorities`, em `src/main/java/com/project/loginproject/resources/UsersResource.java`, são métodos de operações existentes, não comparadores de comportamento. **Não há referência nem casos aprovados de Q-2, nem método de comparação no código lido.** Não é possível provar os CA nesta fase.

## Plano de testes automatizados

**Estado:** TA-01 a TA-06 não podem ser implementados sem presumir critérios ou comportamento. Q-1 não define os checklists nem como avaliar arquitetura hexagonal e SOLID; Q-2 não define a referência comportamental nem os casos de verificação.

- **TA-01 — CA-01.1; RN-1.** Nível previsto: integração (suposição; depende de Q-1 e Q-2). Com o checklist hexagonal e a referência aprovados, avaliar a aplicação: **0** critérios arquiteturais não atendidos e **0** diferenças permitem aprovação. Dados: checklist, referência e casos aprovados, ainda pendentes. **Bloqueado; sem teste implementado.**
- **TA-02 — CA-01.2; RN-1.** Nível previsto: integração (suposição; depende de Q-1 e Q-2). Com os mesmos dados, verificar que **1** critério arquitetural não atendido ou **1** diferença impede aprovação. **Bloqueado; sem teste implementado.**
- **TA-03 — CA-02.1; RN-1.** Nível previsto: integração (suposição; depende de Q-1 e Q-2). Com os checklists SOLID e a referência aprovados, avaliar a aplicação: **0** critérios SOLID não atendidos e **0** diferenças permitem aprovação. Dados pendentes. **Bloqueado; sem teste implementado.**
- **TA-04 — CA-02.2; RN-1.** Nível previsto: integração (suposição; depende de Q-1 e Q-2). Com os mesmos dados, verificar que **1** critério SOLID não atendido ou **1** diferença impede aprovação. **Bloqueado; sem teste implementado.**
- **TA-05 — CA-03.1; RN-1.** Nível previsto: contrato (suposição; depende de Q-2). Comparar a aplicação com a referência aprovada nos casos definidos: **0** diferenças permite aprovação da preservação. Dados pendentes. **Bloqueado; sem teste implementado.**
- **TA-06 — CA-03.2; RN-1.** Nível previsto: contrato (suposição; depende de Q-2). Na mesma comparação, verificar que **1** diferença impede aprovação da preservação. **Bloqueado; sem teste implementado.**
- **TA-07 — diagnóstico do contexto Spring; não cobre RN-1 nem os CA.** Nível: integração. Executar o teste existente de carregamento do contexto Spring; resultado esperado: o contexto carrega sem falha. Não requer dados de teste específicos.

## Testes implementados

TA-01 a TA-06 permanecem bloqueados pelas definições pendentes de Q-1 e Q-2. O teste abaixo mantém somente a verificação de carregamento do contexto existente, identificada como TA-07; ela não comprova RN-1 nem os critérios de aceite.

### `src/test/java/com/project/loginproject/LoginprojectApplicationTests.java` (alterar)

```java
package com.project.loginproject;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class LoginprojectApplicationTests {

	@Test
	void TA_07_contextLoads() {
	}

}
```

## Resultado da execução

- **Comando:** `./mvnw -q -B test`
- **Resultado:** falhou com código de saída `126`, antes de iniciar o Maven.
- **Testes executados:** 0.
- **Falha:** `/bin/sh: ./mvnw: Permission denied`. Não houve falha de teste nem arquivo/linha de teste associado.
- **Causa provável:** o ambiente não permite executar o script `mvnw` diretamente.
- **Classificação:** falha de execução do ambiente, não do teste nem do código; não há evidência para atribuí-la à RN-1.
