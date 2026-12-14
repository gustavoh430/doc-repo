# Security Review · CORE-1

## Ativos e fronteiras de confiança

- **Ativos Sensíveis**: Dados de usuários (credenciais, informações pessoais), lógica de negócios.
- **Fronteiras de Confiança**: Interfaces de entrada e saída, banco de dados, comunicação entre componentes.

## Ameaças (STRIDE)

| Componente                | Ameaça                          | Categoria STRIDE | Impacto         | Probabilidade | 
|--------------------------|---------------------------------|------------------|-----------------|---------------|
| Adaptador de Entrada      | Injeção de Código               | Tampering         | Alto            | Médio         |
| Camada de Aplicação       | Exposição de Dados Sensíveis     | Information Disclosure | Alto            | Médio         |
| Adaptador de Saída        | Acesso Não Autorizado ao Banco  | Repudiation       | Alto            | Baixo         |
| Interfaces de Portas      | Interceptação de Dados          | Spoofing          | Alto            | Médio         |
| Banco de Dados            | Perda de Integridade dos Dados  | Tampering         | Alto            | Baixo         |

## Checklist OWASP

- **A1 - Injeção**: risco. Observação: A injeção de código pode ocorrer no adaptador de entrada se não houver validação adequada.
- **A2 - Quebra de Autenticação**: risco. Observação: A autenticação deve ser revisada para evitar falhas na segurança.
- **A3 - Exposição de Dados Sensíveis**: ok. Observação: Dados sensíveis devem ser criptografados e protegidos.
- **A4 - XML External Entities (XXE)**: não se aplica. Observação: Não há uso de XML na aplicação.
- **A5 - Quebra de Controle de Acesso**: risco. Observação: A implementação de controles de acesso deve ser rigorosa.
- **A6 - Configuração Incorreta de Segurança**: risco. Observação: A configuração deve ser revisada para evitar vulnerabilidades.
- **A7 - Cross-Site Scripting (XSS)**: risco. Observação: A validação de entrada deve prevenir XSS.
- **A8 - Insegurança na Serialização**: não se aplica. Observação: Não há serialização de objetos sensíveis.
- **A9 - Uso de Componentes com Vulnerabilidades Conhecidas**: risco. Observação: Dependências devem ser monitoradas e atualizadas.
- **A10 - Insuficiência de Registro e Monitoramento**: risco. Observação: Logs devem ser implementados para monitorar acessos e atividades suspeitas.

## Mitigações

| Ação                                           | Responsável Sugerido | Prioridade |
|------------------------------------------------|----------------------|------------|
| Implementar validação de entrada no adaptador de entrada | Desenvolvedor         | Alta       |
| Criptografar dados sensíveis no banco de dados | DBA                  | Alta       |
| Implementar autenticação e autorização robustas | Arquiteto de Segurança | Alta       |
| Monitorar logs de acesso ao banco de dados     | Administrador de Sistema | Média      |
| Realizar testes de segurança após cada tarefa   | QA                   | Alta       |
