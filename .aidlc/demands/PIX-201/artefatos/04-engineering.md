# Engineering · PIX-201

## Tarefas

1. **Revisão dos Endpoints**
   - Analisar todos os endpoints que utilizam a serialização com Jackson 2.
   - Identificar as mudanças necessárias para a migração para Jackson 3.

2. **Atualização da Biblioteca**
   - Substituir a dependência de Jackson 2 pela Jackson 3 no projeto.
   - Verificar a compatibilidade da nova versão com o código existente.

3. **Implementação da Serialização**
   - Adaptar o código dos endpoints para utilizar a nova API de serialização do Jackson 3.
   - Testar a serialização de dados em cada endpoint.

4. **Testes Unitários**
   - Criar ou atualizar testes unitários para todos os endpoints afetados.
   - Garantir que todos os testes passem com a nova implementação.

5. **Testes de Integração**
   - Realizar testes de integração com o banco de dados e serviços externos.
   - Validar que a migração não impactou a comunicação com sistemas externos.

6. **Backup de Dados**
   - Realizar backup completo do banco de dados antes da migração.
   - Documentar o processo de backup e restauração.

7. **Validação de Dados**
   - Após a migração, validar a integridade dos dados no banco.
   - Comparar os dados antes e depois da migração para garantir que não houve perda.

8. **Documentação**
   - Atualizar a documentação do projeto para refletir as mudanças realizadas.
   - Incluir informações sobre a nova versão do Jackson e suas funcionalidades.

## Plano de Implementação

1. **Sequência de Tarefas**
   - Iniciar com a revisão dos endpoints.
   - Atualizar a biblioteca e implementar a serialização.
   - Criar/atualizar testes unitários.
   - Realizar testes de integração.
   - Executar o backup de dados.
   - Validar dados após a migração.
   - Atualizar a documentação.

2. **Dependências**
   - A tarefa de atualização da biblioteca depende da revisão dos endpoints.
   - Os testes unitários dependem da implementação da serialização.
   - Os testes de integração dependem da conclusão dos testes unitários.
   - A validação de dados depende da realização do backup.

3. **Pontos de Atenção**
   - Monitorar o tempo de desenvolvimento devido à necessidade de testes rigorosos.
   - Garantir que todas as dependências externas sejam mapeadas antes da migração.
   - Realizar a validação de dados com cuidado para evitar perda de informações.