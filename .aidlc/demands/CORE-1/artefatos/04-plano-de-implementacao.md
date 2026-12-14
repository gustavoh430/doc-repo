# Plano de implementação · CORE-1

## Tarefas

### T-01: Estruturar Módulo de Domínio
- **Objetivo**: Criar a estrutura do Módulo de Domínio, incluindo as entidades `Usuario` e `Credencial`.
- **HU/CA**: HU-01, CA-01.1
- **ADR**: ADR-01
- **Arquivos**: `src/dominio/Usuario.cs`, `src/dominio/Credencial.cs`
- **Pronto quando**: A estrutura do Módulo de Domínio estiver implementada e testada.
- **Depende de**: Nenhuma
- **Estimativa**: P

### T-02: Estruturar Módulo de Aplicação
- **Objetivo**: Criar a estrutura do Módulo de Aplicação, incluindo o `ServicoAutenticacao`.
- **HU/CA**: HU-01, CA-01.1
- **ADR**: ADR-01
- **Arquivos**: `src/aplicacao/ServicoAutenticacao.cs`
- **Pronto quando**: A estrutura do Módulo de Aplicação estiver implementada e testada.
- **Depende de**: T-01
- **Estimativa**: P

### T-03: Estruturar Módulo de Interface
- **Objetivo**: Criar a estrutura do Módulo de Interface, incluindo o `ControladorLogin`.
- **HU/CA**: HU-01, CA-01.1
- **ADR**: ADR-01
- **Arquivos**: `src/interface/ControladorLogin.cs`
- **Pronto quando**: A estrutura do Módulo de Interface estiver implementada e testada.
- **Depende de**: T-02
- **Estimativa**: P

### T-04: Estruturar Módulo de Infraestrutura
- **Objetivo**: Criar a estrutura do Módulo de Infraestrutura, incluindo o `RepositorioUsuarios`.
- **HU/CA**: HU-01, CA-01.1
- **ADR**: ADR-01
- **Arquivos**: `src/infrastrutura/RepositorioUsuarios.cs`
- **Pronto quando**: A estrutura do Módulo de Infraestrutura estiver implementada e testada.
- **Depende de**: T-03
- **Estimativa**: P

### T-05: Implementar migração de código
- **Objetivo**: Refatorar o código existente para a nova arquitetura hexagonal.
- **HU/CA**: HU-01, CA-01.1
- **ADR**: ADR-01
- **Arquivos**: `src/Program.cs`, `src/Startup.cs` (caminhos reais a confirmar)
- **Pronto quando**: O código estiver refatorado e testado.
- **Depende de**: T-04
- **Estimativa**: M

### T-06: Implementar notificações de atraso
- **Objetivo**: Criar um mecanismo para notificar a equipe em caso de atraso na migração.
- **HU/CA**: HU-03, CA-02.1
- **ADR**: ADR-01
- **Arquivos**: `src/notificacoes/Notificador.cs`
- **Pronto quando**: O mecanismo de notificação estiver implementado e testado.
- **Depende de**: T-05
- **Estimativa**: P

## Sequência e paralelismo

1. T-01: Estruturar Módulo de Domínio
2. T-02: Estruturar Módulo de Aplicação (depende de T-01)
3. T-03: Estruturar Módulo de Interface (depende de T-02)
4. T-04: Estruturar Módulo de Infraestrutura (depende de T-03)
5. T-05: Implementar migração de código (depende de T-04)
6. T-06: Implementar notificações de atraso (depende de T-05)

As tarefas T-01 a T-04 podem ser realizadas em paralelo, desde que respeitem a ordem de dependência.

## Pontos de atenção

- **Migrações**: Garantir que a migração não introduza bugs na aplicação existente.
- **Compatibilidade de API**: Verificar se a nova arquitetura mantém a compatibilidade com a API atual.
- **Segurança**: Assegurar que a migração esteja em conformidade com a LGPD, especialmente nas interações com dados pessoais.
