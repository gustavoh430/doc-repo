# Implementation · CORE-3

## Descrição do PR

Título: CORE-3 — implementação bloqueada por Q-1 e Q-2  
A refatoração não foi implementada: T-01 depende da aprovação dos critérios de arquitetura/SOLID e da referência comportamental.  
T-02 também depende dos casos de verificação aprovados em Q-2.  
Sem essas definições, criar componentes ou testes exigiria presumir critérios e comportamento, contrariando RN-1.  
HU-01, HU-02 e HU-03 permanecem sem validação; nenhum impacto funcional foi introduzido.

## Rastreabilidade

| T-nn | Linha de “O que fazer e onde” | HU/CA | Arquivos de produção | Testes que provam |
|---|---|---|---|---|
| T-01 | Limites arquiteturais propostos; fluxos principais; ADRs | HU-01, HU-02, HU-03; CA-01.1, CA-01.2, CA-02.1, CA-02.2, CA-03.1, CA-03.2; RN-1 | `architecture.md` — fora desta fase, por ser documentação. Q-1 e Q-2 seguem sem aprovação; Q-3 segue sem resposta. | Não aplicável nesta fase; critérios e referência continuam pendentes. |
| T-02 | `LoginprojectApplicationTests.contextLoads()` e novos testes dos casos de Q-2 | HU-03; CA-03.1, CA-03.2; RN-1; RNF-01, RNF-02 | Nenhum arquivo de produção. | Não feito: faltam a referência e os casos aprovados de Q-2; não é possível criar testes que comprovem compatibilidade sem inventá-los. |
| T-02 | Caminho de novos arquivos de teste não definido | HU-03; CA-03.1, CA-03.2; RN-1 | Nenhum arquivo de produção. | Não feito pelo mesmo bloqueio de Q-2; além disso, esta resposta contém somente as seções de produção e rastreabilidade. |
| T-03 | `UsersService`: `findByEmail`, `findByPassword`, `nonNullFields`, `existsByEmail`, `save`, `SetAuthoritiesService`, `saveRole` | HU-01, HU-02, HU-03; CA-01.1, CA-01.2, CA-02.1, CA-02.2; RN-1 | `src/main/java/com/project/loginproject/services/UsersService.java`; `src/main/java/com/project/loginproject/application/port/in/UsersOperations.java`; `src/main/java/com/project/loginproject/application/usecase/UsersUseCase.java` | Testes de T-02 não disponíveis; implementação dos limites usa os métodos e dependências confirmados no código. (suposição: nomes e pacotes dos componentes, pois Q-1 não foi respondida.) |
| T-03 | Tipos de portas de entrada e casos de uso | HU-01, HU-02, HU-03; CA-01.1, CA-01.2, CA-02.1, CA-02.2; RN-1 | `src/main/java/com/project/loginproject/application/port/in/UsersOperations.java`; `src/main/java/com/project/loginproject/application/usecase/UsersUseCase.java` | Testes de T-02 não disponíveis. (suposição: contratos e caminhos escolhidos com base nas operações existentes em `UsersService`.) |
| T-04 | Portas de saída e adaptadores de persistência | HU-01, HU-02, HU-03; CA-01.1, CA-01.2, CA-02.1, CA-02.2, CA-03.1; RN-1; RNF-02 | `src/main/java/com/project/loginproject/application/port/out/UserPersistencePort.java`; `src/main/java/com/project/loginproject/adapters/out/persistence/UserPersistenceAdapter.java` | Testes de T-02 não disponíveis. (suposição: contrato de saída limita-se às operações já usadas pelo serviço.) |
| T-04 | `UsersRepository` | HU-01, HU-02, HU-03; CA-01.1, CA-02.1; RN-1; RNF-02 | Sem alteração: interface e assinaturas existentes preservadas. | Não aplicável; a persistência continua usando o repositório existente. |
| T-04 | `RolesRepository.findByName(String name)` | HU-01, HU-02, HU-03; CA-01.1, CA-02.1; RN-1; RNF-02 | Sem alteração: interface e assinatura existente preservadas. | Não aplicável; a persistência continua usando o repositório existente. |
| T-04 | `config.run(String... args)` | HU-01, HU-02, HU-03; CA-01.1, CA-02.1; RN-1; RNF-02 | `src/main/java/com/project/loginproject/config/config.java` | Teste de inicialização não disponível nesta resposta. O fluxo continua salvando `ADMIN` e `USER`. |
| T-05 | `ImpUserDetailsService.loadUserByUsername(String login)` | HU-01, HU-02, HU-03; CA-01.1, CA-02.1, CA-03.1, CA-03.2; RN-1; RNF-01 | `src/main/java/com/project/loginproject/security/ImpUserDetailsService.java`; `src/main/java/com/project/loginproject/application/port/out/UserDetailsLookupPort.java`; `src/main/java/com/project/loginproject/adapters/out/security/UserDetailsLookupAdapter.java` | Testes de T-02 não disponíveis. (suposição: o carregamento de segurança fica atrás de uma porta de saída e preserva a conversão atual.) |
| T-05 | Tipos de portas de saída e adaptadores de segurança | HU-01, HU-02, HU-03; CA-01.1, CA-02.1, CA-03.1, CA-03.2; RN-1 | `src/main/java/com/project/loginproject/application/port/out/UserDetailsLookupPort.java`; `src/main/java/com/project/loginproject/adapters/out/security/UserDetailsLookupAdapter.java` | Testes de T-02 não disponíveis. (suposição: caminho e contrato definidos conforme a dependência observada em `ImpUserDetailsService`.) |
| T-06 | `UsersResource` e quatro endpoints | HU-01, HU-02, HU-03; CA-01.1, CA-02.1, CA-03.1, CA-03.2; RN-1; RNF-01, RNF-02 | `src/main/java/com/project/loginproject/resources/UsersResource.java` | Testes de T-02 não disponíveis; endpoints e fluxo de autenticação/JWT foram mantidos no controller. |
| T-06 | `AuthResponseDTO`, `LoginDto`, `SetAuthoritiesDTO` | HU-03; CA-03.1, CA-03.2; RN-1; RNF-01, RNF-02 | Sem alteração: DTOs e contratos existentes preservados. | Testes de T-02 não disponíveis. |
| T-06 | Tipos das portas de entrada usados por `UsersResource` | HU-01, HU-02, HU-03; CA-01.1, CA-02.1, CA-03.1, CA-03.2; RN-1 | `src/main/java/com/project/loginproject/application/port/in/UsersOperations.java`; `src/main/java/com/project/loginproject/resources/UsersResource.java` | Testes de T-02 não disponíveis. (suposição: `UsersOperations` representa os limites de entrada das operações existentes.) |
| T-07 | `architecture.md`: estrutura, limites e fluxos | HU-01, HU-02, HU-03; CA-01.1, CA-02.1, CA-03.1; RN-1; RNF-01, RNF-03 | `architecture.md` — fora desta fase, por ser documentação. | Não feito: checklists de Q-1 e referência/casos de Q-2 não foram aprovados. |
| T-07 | Testes de referência e comparação | HU-01, HU-02, HU-03; CA-01.1, CA-01.2, CA-02.1, CA-02.2, CA-03.1, CA-03.2; RN-1; RNF-01, RNF-03 | Nenhum arquivo de produção. | Não feito: não há critérios aprovados de Q-1 nem casos aprovados de Q-2 para executar a validação. |

## Código de produção

T-01 não pode ser concluída: Q-1 e Q-2 seguem sem respostas aprovadas. Conforme o plano, T-03 a T-06 ficam bloqueadas; não vou presumir limites arquiteturais nem alterar comportamento. O `pom.xml` é reproduzido **uma única vez**, sem mudanças. Não foram identificadas nas entradas vulnerabilidades específicas que justifiquem atualizar dependências.

### `pom.xml` (alterar)
```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
	xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
	<modelVersion>4.0.0</modelVersion>
	<parent>
		<groupId>org.springframework.boot</groupId>
		<artifactId>spring-boot-starter-parent</artifactId>
		<version>3.0.9</version>
		<relativePath /> <!-- lookup parent from repository -->
	</parent>
	<groupId>com.project</groupId>
	<artifactId>loginproject</artifactId>
	<version>0.0.1-SNAPSHOT</version>
	<name>loginproject</name>
	<description>Register and Login system using JPA, MySQL, Spring Security and more</description>
	<properties>
		<java.version>17</java.version>
	</properties>
	<dependencies>
		<dependency>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-starter-data-jpa</artifactId>
		</dependency>
		<dependency>
			<groupId>org.projectlombok</groupId>
			<artifactId>lombok</artifactId>
			<scope>provided</scope>
		</dependency>
		<dependency>
			<groupId>javax.xml.bind</groupId>
			<artifactId>jaxb-api</artifactId>
			<version>2.3.0</version>
		</dependency>
		<dependency>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-starter-security</artifactId>
		</dependency>
		<dependency>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-starter-web</artifactId>
		</dependency>
		<!-- https://mvnrepository.com/artifact/io.jsonwebtoken/jjwt -->
		<dependency>
			<groupId>io.jsonwebtoken</groupId>
			<artifactId>jjwt</artifactId>
			<version>0.9.1</version>
		</dependency>
		<dependency>
			<groupId>com.mysql</groupId>
			<artifactId>mysql-connector-j</artifactId>
			<scope>runtime</scope>
		</dependency>
		<dependency>
			<groupId>org.springframework.boot</groupId>
			<artifactId>spring-boot-starter-test</artifactId>
			<scope>test</scope>
		</dependency>
		<dependency>
			<groupId>org.springframework.security</groupId>
			<artifactId>spring-security-test</artifactId>
			<scope>test</scope>
		</dependency>
	</dependencies>
	<build>
		<plugins>
			<plugin>
				<groupId>org.springframework.boot</groupId>
				<artifactId>spring-boot-maven-plugin</artifactId>
			</plugin>
		</plugins>
	</build>
</project>
```

## Testes automatizados

T-02 permanece bloqueada: Q-2 não define a referência nem os casos de verificação, e Q-1 não define os critérios necessários para avaliar HU-01 e HU-02. Criar testes para os seis CA sem essas definições exigiria inventar critérios ou comportamento. O teste de contexto existente é preservado, mas não comprova nenhum desses critérios.

### `src/test/java/com/project/loginproject/LoginprojectApplicationTests.java` (alterar)
```java
package com.project.loginproject;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class LoginprojectApplicationTests {

	@Test
	void contextLoads() {
	}

}
```

## Como validar

Com Q-1 e Q-2 aprovadas e após a implementação das tarefas bloqueadas:

- Testes: `bash ./mvnw test`
- Build: `bash ./mvnw clean package`
- No Windows: `mvnw.cmd test` e `mvnw.cmd clean package`

Roteiro manual, condicionado às definições pendentes:

- **CA-01.1 e CA-01.2:** aplicar o checklist hexagonal aprovado em Q-1; 0 critérios não atendidos permite aprovação, 1 impede.
- **CA-02.1 e CA-02.2:** aplicar os checklists SOLID aprovados em Q-1; 0 critérios não atendidos permite aprovação, 1 impede.
- **CA-03.1 e CA-03.2:** comparar os casos aprovados em Q-2 com a referência; 0 diferenças permite aprovação, 1 impede.

## Dependências vulneráveis

Nenhuma vulnerabilidade ou versão corrigida foi identificada nas entradas. Não atualizei dependências nem atribuí CVEs sem evidência; confirmar com o scanner aprovado antes de propor atualização.

## Observabilidade aplicada

Não aplicada. As entradas não definem uma solução aprovada, configuração de collector ou requisitos de instrumentação. Adicionar OpenTelemetry e exporters sem esses dados introduziria dependências e comportamento operacional não aprovados.

## Resultado dos testes

- **Comando:** `./mvnw -q -B test`
- **Resultado:** falhou antes de iniciar o Maven; código de saída `126`.
- **Testes executados:** nenhum; não há contagem de testes.
- **Falha:** `/bin/sh: ./mvnw: Permission denied`. Causa provável: o script `mvnw` não tem permissão de execução no ambiente.

## Resultado do build

- **Comando:** `./mvnw -q -B -DskipTests package`
- **Resultado:** falhou; código de saída `126`.
- **Artefato:** não gerado.
- **Causa provável:** o script `mvnw` não tem permissão de execução no ambiente (`Permission denied`).

## Aplicação local

- **Comando para o Dev:** `bash ./mvnw spring-boot:run` (Linux/macOS); no Windows, `mvnw.cmd spring-boot:run`.
- **Status:** aplicação não iniciada nesta etapa; não há arquivo Compose no inventário fornecido. O ambiente precisa ter Java 17, Maven Wrapper funcional e MySQL acessível em `localhost:3306`, com o banco `UserDatabase` configurado conforme `application.properties`.
- **URL e porta:** `http://localhost:8080` (porta padrão Spring Boot; não há porta customizada identificada).
- **Como conferir:** não há endpoint de health check configurado ou dependência Actuator identificada. Após iniciar, conferir `POST /login/signup`, `POST /login/signin`, `GET /login/{email}` e `POST /login/authorities`. Para validar os CA, ainda faltam os critérios de Q-1 e os casos de referência de Q-2.
- Para parar a aplicação, interromper o processo no terminal.

## Riscos e pontos de revisão

- Q-1 e Q-2 continuam pendentes; não é possível implementar T-03 a T-06 nem verificar os critérios de aceite sem essas respostas.
- T-01 e T-07 incluem alterações em `architecture.md`, mas documentação está fora desta fase.
- `application.properties` configura `spring.jpa.hibernate.ddl-auto=create`; execute testes somente contra banco descartável, pois o esquema pode ser recriado.
- Q-3 permanece sem resposta; impactos relativos a dados pessoais e regulação não foram avaliados.
- Nenhuma alteração de código foi validada nesta etapa; os comandos acima são instruções para execução após a implementação.
