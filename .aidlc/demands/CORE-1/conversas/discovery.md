# Conversa de Discovery · CORE-1

Status: em andamento

**PO (Gustavo):** A aplicacao de nome loginproject, encontrada em https://github.com/gustavoh430/loginproject, está numa arquitetura mvc, mas quero transformar em hexagonal, seguindo o padrao de mercado

**Agente:** Qual problema concreto na manutenção ou evolução do `loginproject` motivou a migração para arquitetura hexagonal, e quais desenvolvedores ou equipes são mais afetados por ele?

**PO (Gustavo):** precisamos adequar ao padrao atual de arquitetura. Por enquanto, somente o time core é afetada por ele

**Agente:** Quais dores o MVC atual causa ao time core, por exemplo, dificuldade para testar, acoplar serviços ou trocar tecnologias?

**PO (Gustavo):** Muito acoplamento e pouca divisao de responsabilidades

**Agente:** Qual resultado o time core espera com a migração e quais métricas indicariam sucesso, como cobertura de testes, tempo de desenvolvimento ou facilidade de substituição de tecnologias?

**PO (Gustavo):** esperamos adequacao as normas definidas, maior capacidade de teste, menor acoplamento

**Agente:** Quais normas ou padrões de arquitetura, além da separação em hexagonal, devem ser seguidos e existe algum prazo ou restrição técnica para a migração?

**PO (Gustavo):** somente o hexagonal. O prazo é amanha

**Agente:** Qual fica explicitamente fora do escopo da migração — por exemplo, novas funcionalidades, troca de tecnologias ou ajustes de infraestrutura — apesar do prazo de amanhã?

**PO (Gustavo):** nenhuma nova funcionalidade deve ser implementada e nada relacionado a infraestrutura

**Agente:** Quais dependências externas, riscos técnicos ou dúvidas conhecidas podem impedir concluir a migração até amanhã?

**PO (Gustavo):** nenhuma

**Agente:** Além do time core, existem usuários finais ou outros stakeholders que devam ser considerados impactados pela migração, mesmo sem mudanças visíveis no produto?

**Agente:** Que usuários finais, áreas ou sistemas dependem do `loginproject` e poderiam ser impactados pela migração, mesmo sem mudanças visíveis no produto?
