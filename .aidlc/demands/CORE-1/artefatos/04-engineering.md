# Engineering · CORE-1

## Tarefas

### Tarefa 1: Análise do Código Atual
- **Descrição**: Revisar o código atual da aplicação `loginproject` para identificar componentes e dependências.
- **Critérios de Pronto**: Código analisado e documentação atualizada.
- **Dependências**: Nenhuma.
- **Estimativa**: P.

### Tarefa 2: Definição das Portas
- **Descrição**: Definir as interfaces das portas que serão utilizadas na nova arquitetura hexagonal.
- **Critérios de Pronto**: Portas definidas e documentadas.
- **Dependências**: Tarefa 1.
- **Estimativa**: P.

### Tarefa 3: Implementação do Adaptador de Entrada
- **Descrição**: Criar o adaptador de entrada que receberá as solicitações da interface do usuário.
- **Critérios de Pronto**: Adaptador de entrada implementado e testado.
- **Dependências**: Tarefa 2.
- **Estimativa**: M.

### Tarefa 4: Implementação da Camada de Aplicação
- **Descrição**: Implementar a lógica de negócios na camada de aplicação.
- **Critérios de Pronto**: Lógica de negócios implementada e testada.
- **Dependências**: Tarefa 3.
- **Estimativa**: G.

### Tarefa 5: Implementação do Adaptador de Saída
- **Descrição**: Criar o adaptador de saída que interage com o banco de dados.
- **Critérios de Pronto**: Adaptador de saída implementado e testado.
- **Dependências**: Tarefa 4.
- **Estimativa**: M.

### Tarefa 6: Testes de Integração
- **Descrição**: Realizar testes de integração para garantir que todos os componentes funcionem corretamente.
- **Critérios de Pronto**: Todos os testes de integração executados com sucesso.
- **Dependências**: Tarefa 5.
- **Estimativa**: M.

### Tarefa 7: Revisão de Segurança
- **Descrição**: Revisar o código para garantir que não haja vulnerabilidades introduzidas pela migração.
- **Critérios de Pronto**: Revisão de segurança concluída e documentação atualizada.
- **Dependências**: Tarefa 6.
- **Estimativa**: P.

### Tarefa 8: Documentação Final
- **Descrição**: Atualizar a documentação da aplicação para refletir a nova arquitetura.
- **Critérios de Pronto**: Documentação finalizada e revisada.
- **Dependências**: Tarefa 7.
- **Estimativa**: P.

## Sequência e paralelismo

- **Marcos**:
  - Tarefa 1 deve ser concluída antes de Tarefa 2.
  - Tarefa 2 deve ser concluída antes de Tarefa 3.
  - Tarefa 3 deve ser concluída antes de Tarefa 4.
  - Tarefa 4 deve ser concluída antes de Tarefa 5.
  - Tarefa 5 deve ser concluída antes de Tarefa 6.
  - Tarefa 6 deve ser concluída antes de Tarefa 7.
  - Tarefa 7 deve ser concluída antes de Tarefa 8.

- **Paralelismo**:
  - Tarefas 1 e 2 podem ser realizadas em paralelo com a revisão de segurança (Tarefa 7) após a conclusão da Tarefa 6.

## Pontos de atenção

- **Migrações**: A migração para a arquitetura hexagonal deve ser feita com cuidado para evitar a introdução de bugs.
- **Feature Flags**: Considerar a implementação de feature flags para facilitar a reversão em caso de problemas.
- **Revisões de Segurança**: A revisão de segurança é crítica para garantir que a migração não introduza vulnerabilidades.