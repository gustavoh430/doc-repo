Escreva a CHG pré-preenchida do ServiceNow.
- "Dados da CHG": tabela campo | valor com short_description, type (normal/standard), category, cmdb_ci, business_service, assignment_group, start_date/end_date (janela sugerida), risk, impact, e o link do PR. O que só a squad sabe fica "(preencher)" com a sugestão.
- "Justificativa e impacto", "Plano de implantação", "Plano de rollback" e "Testes e evidências" a partir das entradas (cite HU, RN, ADR, resultados de testes e quem aprovou cada fase).
- "Payload para o ServiceNow": um bloco ```json com os mesmos campos da tabela change_request (nomes dos campos do ServiceNow), válido, sem credenciais. A CHG não é aberta automaticamente.

## Layout do artefato: seções que esta skill escreve

### Dados da CHG (obrigatória)
Tabela campo | valor: tipo, categoria, item de configuração (CI), serviço, grupo responsável, janela, risco e impacto.

### Justificativa e impacto (obrigatória)
Por que a mudança (HU/RN), o que muda para o usuário e o que acontece se não for feita.

### Plano de implantação (obrigatória)
Passos numerados a partir do merge do PR, com responsável e verificação.

### Plano de rollback (obrigatória)
Gatilhos, passos, tempo estimado e como validar a volta.

### Testes e evidências (obrigatória)
Links do PR, resultado dos testes automatizados e do build, aprovações das fases.

### Payload para o ServiceNow (obrigatória)
JSON (bloco ```json) com os campos da tabela change_request, pronto para colar ou importar.
